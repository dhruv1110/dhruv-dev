// Only added to the isolated WebAssembly build. The synchronous detector runs
// without the mobile job queue, deadlines, or submit callback.
use crate::{
    ExecutionPlan, engine,
    normalize::{OriginalSpans, TextView},
    normalize_lexicon_term,
    packs::{ScanViews, scan},
};
use serde_json::json;
use std::cell::RefCell;

thread_local! {
    static BUFFER: RefCell<[u8; 32768]> = const { RefCell::new([0; 32768]) };
    static POLICY: RefCell<Option<(String, ExecutionPlan, serde_json::Value)>> = const { RefCell::new(None) };
}

// JS writes one UTF-8 request at this address, then copies the result out.
#[unsafe(no_mangle)]
pub extern "C" fn buffer() -> *mut u8 {
    BUFFER.with_borrow_mut(|bytes| bytes.as_mut_ptr())
}

fn compile(options: &str) -> Option<(ExecutionPlan, serde_json::Value)> {
    let (english, terms, exceptions): (bool, Vec<String>, Vec<String>) =
        serde_json::from_str(options).ok()?;
    let allowlist = exceptions
        .iter()
        .map(|s| normalize_lexicon_term(s, true))
        .collect::<Result<Vec<_>, _>>()
        .ok()?;
    let mut rules = vec![];
    if english {
        rules.push(json!({"id":"english","detector":"profanityEn@v1",
            "required":true,"onMatch":"redact","onUnavailable":"needsReview","allowlist":allowlist}));
    }
    if !terms.is_empty() {
        rules.push(json!({"id":"custom","detector":"termList@v1","terms":terms,
            "matchMode":"wholeWord","foldObfuscation":true,"allowlist":allowlist,
            "required":true,"onMatch":"redact","onUnavailable":"needsReview"}));
    }
    if rules.is_empty() {
        return None;
    }
    let policy = json!({"schemaVersion":2,"id":"chat","version":"1",
        "packs":["dev.dhruv.chat@v1"],"definitions":[{"id":"dev.dhruv.chat@v1","rules":rules}]});
    Some((ExecutionPlan::from_json(&policy.to_string()).ok()?, policy))
}

fn check(input: &str, plan: &ExecutionPlan, policy: &serde_json::Value) -> Option<String> {
    let folded = TextView::new_lexicon(input, 1 << 20, true, None, None, || false).ok()?;
    let views = ScanViews {
        lexicon_folded: Some(&folded),
        ..Default::default()
    };
    let mut spans = OriginalSpans::new(input);
    let mut findings = vec![];
    let mut matched = vec![];
    for rule in &plan.rules {
        let hits = scan(rule, views, &mut spans, 4096, || false).ok()?;
        if !hits.is_empty() {
            matched.push(&rule.rule.id);
        }
        findings.extend(hits);
    }
    let text = engine::redact_text(input, findings)?;
    Some(json!({"text":text,"rules":matched,"normalized":folded.text.as_str(),"policy":policy}).to_string())
}

#[unsafe(no_mangle)]
pub extern "C" fn check_chat(len: usize) -> i32 {
    BUFFER.with_borrow_mut(|bytes| {
        let output = bytes
            .get(..len)
            .and_then(|raw| std::str::from_utf8(raw).ok())
            .and_then(|request| request.split_once('\n'))
            .and_then(|(options, message)| {
                POLICY.with_borrow_mut(|cache| {
                    if cache.as_ref().is_none_or(|(key, _, _)| key != options) {
                        let (plan, policy) = compile(options)?;
                        *cache = Some((options.to_owned(), plan, policy));
                    }
                    let (_, plan, policy) = cache.as_ref()?;
                    check(message, plan, policy)
                })
            });
        bytes.fill(0);
        match output {
            Some(text) if text.len() <= bytes.len() => {
                bytes[..text.len()].copy_from_slice(text.as_bytes());
                text.len() as i32
            }
            _ => -1,
        }
    })
}
