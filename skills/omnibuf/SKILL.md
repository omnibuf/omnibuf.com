---
name: omnibuf
description: >-
  Work with OmniBuf v1 binary serialization across all 21 runtimes, .proto schemas,
  buf.gen.yaml plugins, Opaque wire-splicing views, Field #0 self-describing packets,
  SQL database extensions, and the omnibuf CLI. Use when adding OmniBuf to a project,
  encoding or decoding .obuf files, migrating from Protobuf or JSON, or debugging wire bytes.
---

# OmniBuf

OmniBuf v1 is a binary wire format for numbered fields. Every field carries an explicit 4-bit wire type, every container carries a byte length prefix, and optional Field #0 metadata embeds field names on the wire.

## Reference Routing

Read only the reference needed for the task:

- **Installing a library, configuring `buf.gen.yaml`, or looking up language APIs:** [references/runtimes.md](references/runtimes.md) (covers all 16 language runtimes, 5 game engine runtimes, SQL extensions, and inspection tooling).
- **Wire encoding, Prefix-Varints, container headers, Field #0, or validation/Editions edge cases:** [references/wire-v1.md](references/wire-v1.md) (distilled from `https://omnibuf.com/spec/v1`).

## Core Mental Model

### Same `.proto` Schemas, Different Wire Bytes

OmniBuf reuses Protobuf field numbers (`1..536,870,911`) and supports `.proto` schemas (proto3 and Protobuf Editions 2023, 2024, and 2026), but its wire bytes are **not** wire-compatible with Protobuf. Never pass raw Protobuf bytes into an OmniBuf decoder (or vice versa) without transcoding through a message struct or descriptor pool.

### Three Adoption Paths (Identical Wire Bytes)

Most runtimes offer up to three ways to define messages. All three emit identical OmniBuf v1 wire bytes:

1. **Native annotated structs or declarative schemas (zero `.proto` files):** Go `omnibuf:"..."` struct tags, Rust `#[derive(OmniBuf)]`, TypeScript `defineMessage`, Python `@omnibuf_message`, C++20 `StructTraits<T>`, Java/C#/PHP annotations, Kotlin `kotlinx.serialization` `@OmniBufField`, Swift `OmniBufStruct`, Dart `OmniBufSchema`, Elixir `OmniBuf.Schema`, Ruby `OmniBuf::Message`, Zig `omnibuf_fields`, Unity Roslyn `[OmniBufMessage]`, Luau `defineSchema`.
2. **Existing Protobuf types or descriptors (drop-in bridge):** Serialize existing generated Protobuf classes directly (`omnibufproto` in Go, `@omnibuf/core` with `protobuf-es`, `buffa_codec`/`prost_codec` in Rust, `OmniBufProtobuf` in Java/Kotlin/C#/Swift, `ProtobufOmniBufCodec` in Dart, `DescriptorPool` in C++).
3. **Buf / `protoc` codegen (`protoc-gen-omnibuf-*`):** Generates single-pass encode/decode methods and zero-decode `Opaque<T>` views for maximum throughput.

### Self-Describing Wire Types & Field #0

- **Schema-less decoding works by default.** Every tag carries an explicit 4-bit wire type (`0..15`), and `WireArray` / `WireMap` headers carry explicit element/key/value type bytes. Running `DecodeBlind` or `omnibuf packet.obuf` recovers exact booleans, signed vs. unsigned integers, floats, UTF-8 strings, raw bytes, arrays, maps, and nested messages under `field_<N>` keys.
- **Field #0 (`SchemaMeta`) adds original field names.** Enable self-describing mode (`SelfDescribing: true` / `selfDescribing: true` / `--field0`) when writing logs, fixtures, dev saves, or debug packets. Turn it off on bandwidth-sensitive hot paths to keep packets compact.

### Lazy `Opaque<T>` Views & Wire Splicing

Generated `Opaque<T>` wrappers scan field tags in `O(fields)` time by stepping over container `ByteLen` prefixes. Use `Opaque<T>` when a service inspects a few routing fields or updates one scalar inside a large payload:

- Unread nested containers are skipped in `O(1)` by byte length.
- Calling setters and re-marshaling copies untouched field ranges verbatim (including unknown fields and valid Field #0 blocks) and splices only mutated fields.
- Cleared fields and overwritten `oneof` siblings are stripped cleanly, and enclosing container lengths grow or shrink automatically across Prefix-Varint width boundaries.

## Inspecting `.obuf` Files with the CLI

Install `omnibuf`:

```sh
brew install omnibuf/tap/omnibuf
# Alternatives:
# mise use -g github:omnibuf/omnibuf-cli
# curl -fsSL https://omnibuf.com/install.sh | sh
# go install github.com/omnibuf/omnibuf-cli/cmd/omnibuf@latest
```

Common workflows:

```sh
# Decode any .obuf packet to JSON (uses Field #0 names if present, else field_<N>)
omnibuf packet.obuf
omnibuf -c packet.obuf

# Query nested fields with built-in jq filters (-r for raw strings)
omnibuf -r '.location.city' packet.obuf
omnibuf -c '.neighbors[] | select(.established) | .router' packet.obuf

# Decode hex (-x) or base64 (-b) input
echo "21b20467" | omnibuf -x -c

# Encode JSON to self-describing .obuf bytes (auto-detects JSON input)
echo '{"city": "FRA", "rack": 42}' | omnibuf > event.obuf

# Encode deterministically (sorted keys) or omit Field #0
echo '{"city": "FRA", "rack": 42}' | omnibuf --deterministic --no-field0 > compact.obuf

# Encode or decode using a compiled Protobuf FileDescriptorSet (.pb, .pb.gz, .json)
omnibuf encode --schema descriptors.pb --type demo.v1.PeerUpdate input.json > packet.obuf
omnibuf decode --schema descriptors.pb --type demo.v1.PeerUpdate packet.obuf
```

Pass `--field0` (alias `--self-describing`) with `omnibuf encode --schema ...` to embed Field #0 names alongside exact `.proto` field numbers.

## Common Pitfalls & Rules

- **Strict UTF-8 on `WireString`:** Every full-message decoder and wire splicer rejects invalid UTF-8 on every `WireString` in a packet, including unknown fields and Field #0. Store arbitrary binary data in `bytes` (`WireBytes`), never `string`.
- **Signed vs. unsigned integers:** Protobuf `int32`, `int64`, `sint32`, `sint64`, and enums all encode as ZigZag `WireSint (1)`. Only `uint32` and `uint64` use `WireUint (0)`. Fixed-width integers use `WireFixed32/64` and `WireSfixed32/64` (little-endian two's complement, no ZigZag).
- **Zero-copy buffer lifetimes:** Zero-copy decode options (such as Go `UnmarshalOmniBuf(pkt, true)` or Rust/C++/Zig/Blood borrowed views) alias directly into the input slice. Keep the source byte buffer alive and immutable while borrowed strings or views remain in use.
- **No cross-implementation canonical wire bytes:** Encoders may reserve 2-byte Prefix-Varint length slots for single-pass backpatching and emit fields in any order. Use deterministic mode (`MarshalDeterministic` / `deterministic: true` / `--deterministic`) when you need ascending field order and sorted map keys.
- **Implicit-presence `-0.0`:** Implicit-presence float omission checks for the all-zero `+0.0` bit pattern. Negative zero (`-0.0`) is emitted on the wire and round-trips with its sign bit intact.
- **Untrusted inputs:** Default max container depth is `32`. Every `WireSubMsg`, `WireArray`, and `WireMap` adds `+1` to nesting depth (so an array or map of submessages adds `+2`). Always enforce message-size and allocation budgets on untrusted wire bytes.
- **Protobuf Well-Known Types:** `Timestamp`, `Duration`, `Any`, `Struct`, and wrapper messages have no special wire encoding in v1. They serialize as regular messages by field number.
- **Unsupported legacy Protobuf features:** `proto2` `TYPE_GROUP`, `required` / `LEGACY_REQUIRED`, `utf8_validation = NONE`, and non-option payload extensions are rejected across all runtimes.

## Implementation Checklist

1. Pick the target runtime and install command in [references/runtimes.md](references/runtimes.md).
2. Start with native annotated types (no `.proto`) or the existing Protobuf bridge; add `protoc-gen-omnibuf-*` via `buf.gen.yaml` when you want single-pass generated codecs or `Opaque<T>` wire splicing.
3. Keep `SelfDescribing` / Field #0 off for hot-path payloads and on for debug dumps, CLI fixtures, or inspectable save files.
4. Verify cross-language wire bytes with `omnibuf -c` (or `DecodeBlind`) and check container/schema edge cases against [references/wire-v1.md](references/wire-v1.md).
