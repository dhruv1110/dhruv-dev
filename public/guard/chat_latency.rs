// Save as crates/engine/examples/chat_latency.rs in OnDeviceGuard cfd4aef.
// cargo run --release --locked -p ondevice-guard-core --example chat_latency
mod common;
use common::{percentile, wait};
use ondevice_guard_core::{GuardEngine, Limits};
use std::time::Instant;

fn main() {
    let engine = GuardEngine::new(Limits::default()).unwrap();
    let chat = engine.text_session(&["moderation.profanityEn@v1"]).unwrap();
    let mut samples = Vec::with_capacity(10_000);
    for i in 0..10_100 {
        let start = Instant::now();
        let result = wait(chat.redact("This game is sh1t.")).unwrap();
        let elapsed = start.elapsed().as_nanos();
        assert_eq!(
            result.redacted_text.as_deref(),
            Some("This game is [REDACTED_PROFANITY].")
        );
        if i >= 100 {
            samples.push(elapsed);
        }
    }
    wait(engine.close());
    for p in [50, 95] {
        println!("p{p} = {:.1} µs", percentile(&mut samples, p) as f64 / 1_000.0);
    }
}
