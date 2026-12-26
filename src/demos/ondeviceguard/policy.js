import { report, archive } from '../download.js';
import defaultPolicy from '../../data/default-policy.json' with { type: 'json' };

const quote = (value) => JSON.stringify(value);
const literal = (value) => quote(value).replaceAll('$', '\\$');
function flutterPack(policy) {
  const rules = policy.definitions[0].rules.map((rule) => {
    const args =
      rule.id === 'custom'
        ? 'terms: ' + literal(rule.terms)
        : 'detector: GuardDetectors.profanityEnV1';
    return `GuardPackRule${rule.id === 'custom' ? '.termList' : ''}(
        id: "${rule.id}", ${args},
        onMatch: GuardAction.redact,
        allowlist: ${literal(rule.allowlist)},
      )`;
  });
  return `GuardPack.define(
    id: "dev.dhruv.chat", version: 1,
    rules: [
      ${rules.join(',\n      ')},
    ],
  )`;
}
export function integration(platform, policy, hold) {
  const plain = JSON.stringify(policy) === JSON.stringify(defaultPolicy);
  const json = JSON.stringify(policy);
  if (platform === 0)
    return `import 'package:ondevice_guard/ondevice_guard.dart';

Future<bool> submitChat(
  OnDeviceGuard engine, String text,
  void Function(String) send,
) async {
  final chat = await engine.createTextSession(
    GuardPlan.compose([${plain ? 'GuardPacks.moderation.profanityEn.v1' : flutterPack(policy)}]),
  );
  try {
    ${
      hold
        ? 'return await chat.submit(text: text, onReady: send);'
        : `final r = await chat.redact(text);
    final output = r.redactedText ??
        (r.report.canSubmit ? text : null);
    if (output == null) return false;
    send(output);
    return true;`
    }
  } finally {
    await chat.close();
  }
}`;
  if (platform === 1)
    return `import OnDeviceGuard

func submitChat(
  engine: GuardEngine, text: String,
  send: @Sendable (String) -> Void
) async throws -> Bool {
  let chat = try engine.textSession(${plain ? 'packs: [GuardPacks.moderationProfanityEnV1]' : 'document: ' + quote(json)})
  do {
    ${
      hold
        ? 'let ok = try await chat.submit(text, onReady: send)'
        : `let r = try await chat.redact(text)
    let output = r.redactedText ?? (r.report.canSubmit ? text : nil)
    if let output { send(output) }
    let ok = output != nil`
    }
    await chat.close()
    return ok
  } catch {
    await chat.close()
    throw error
  }
}`;
  if (platform === 2)
    return `import io.github.dhruv1110.ondeviceguard.*

suspend fun submitChat(
  engine: GuardEngine, text: String,
  send: suspend (String) -> Unit
): Boolean = engine.${plain ? 'textSession(GuardPacks.MODERATION_PROFANITY_EN_V1)' : 'textSessionFromJson(' + literal(json) + ')'}.use { chat ->
  ${
    hold
      ? 'chat.submit(text, send)'
      : `val r = chat.redact(text)
  val output = r.redactedText ?: text.takeIf { r.report.canSubmit }
  if (output != null) send(output)
  output != null`
  }
}`;
  return `use ondevice_guard_core::{GuardEngine, Error${plain ? ', packs::ids' : ''}};

async fn submit_chat(
    engine: &GuardEngine, text: &str,
    send: impl FnOnce(&str)
) -> Result<bool, Error> {
    let chat = engine.${plain ? 'text_session(&[ids::MODERATION_PROFANITY_EN_V1])' : 'text_session_from_json(' + quote(json) + ')'}?;
    ${
      hold
        ? 'Ok(chat.submit(text, send).await?.is_some())'
        : `let r = chat.redact(text).await?;
    if let Some(output) = r.redacted_text.as_deref() {
        send(output);
    } else if r.report.can_submit() {
        send(text);
    } else {
        return Ok(false);
    }
    Ok(true)`
    }
}`;
}
export function exampleFiles(policy, hold, platform) {
  const code = integration(3, policy, hold);
  const entry = `${code}

mod common;
use common::wait;
use ondevice_guard_core::Limits;

fn main() {
    let engine = GuardEngine::new(Limits::default()).unwrap();
    let sample = std::env::args().nth(1).unwrap_or_else(|| "This game is sh1t.".into());
    let sent = wait(submit_chat(&engine, &sample, |s| println!("{}", s)));
    wait(engine.close());
    if !sent.unwrap() { println!("Held"); }
}`;
  return {
    'chat_check.rs': entry,
    'policy.json': JSON.stringify(policy, null, 2),
    [['submit_chat.dart', 'SubmitChat.swift', 'SubmitChat.kt', 'submit_chat.rs'][platform]]:
      integration(platform, policy, hold),
    'README.md': `Copy chat_check.rs into crates/engine/examples in OnDeviceGuard cfd4aef. Run from the checkout root.

    cargo run --locked -p ondevice-guard-core --example chat_check -- "This game is sh1t."

This example contains your terms and exceptions. It uses the ${hold ? 'Hold' : 'Redact'} action. The JSON describes matching and redaction. Hold is enforced by the submit callback. Errors must prevent sending. The separate integration snippet assumes an open engine.`,
  };
}
export function policyGuide(q, examples, source) {
  const select = q('#of-platform'),
    download = q('.download-code'),
    json = q('.export-policy');
  let policy = defaultPolicy;
  function update() {
    const i = select.selectedIndex,
      example = examples[i],
      hold = q('.policy-action').value === 'Hold';
    q('.integration').textContent = example.details;
    q('.platform-guide').href = source + example.link;
    q('.platform-guide').textContent = example.label + ' ↗';
    download.disabled = json.disabled = !policy;
    q('.recipe pre').textContent = policy
      ? integration(i, policy, hold)
      : 'Check your Chat policy before exporting.';
    q('.expected').textContent = policy
      ? (hold
          ? 'Hold · The callback receives only clean text. A match returns false.'
          : 'Redact · The callback receives the masked copy on a match and the original on a clean result.') +
        ' Hold the draft on errors. The download includes your terms and exceptions.'
      : '';
    if (!policy) return;
    json.onclick = () => report('policy', policy);
    download.onclick = () => archive('chat-check', exampleFiles(policy, hold, i));
  }
  select.onchange = update;
  update();
  return (value) => {
    policy = value;
    update();
  };
}
