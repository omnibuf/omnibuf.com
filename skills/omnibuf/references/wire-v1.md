# OmniBuf v1 Wire Format Reference

Concise byte-level reference for OmniBuf v1. Canonical specification: `https://omnibuf.com/spec/v1`.

## 1. Message Layout & Merge Semantics

Root messages have no header, footer, padding, or outer length prefix (an empty message is 0 bytes). Fields appear back-to-back as `[Tag][Value]` pairs. Concatenating two valid OmniBuf packets produces a valid merged packet:

- **Scalars:** Last occurrence wins.
- **Arrays (`WireArray`):** Elements append in wire order. An empty array (`Count = 0`) adds 0 items and preserves prior elements.
- **Submessages (`WireSubMsg`):** Each occurrence validates against its own `ByteLen` boundary; inner fields merge recursively.
- **Maps (`WireMap`):** Entries merge in wire order. Duplicate keys replace the prior value outright (even for submessage, array, or map values).

Decode modes on an existing message object:

- **Replace (standard unmarshal):** Omitted fields reset to their default. The first occurrence of an array or map clears prior contents; later occurrences in the same packet append or merge. A present empty submessage (`ByteLen = 0`) clears prior destination fields while keeping the submessage present and empty.
- **Merge:** Omitted fields stay intact. A present empty submessage preserves existing fields (or initializes an absent submessage to empty). Incoming arrays/maps/submessages append or merge.

Type mismatch rules:

- **Schema-aware decode:** A known field number with an unexpected tag wire type is handled as an unknown field (validated and skipped or preserved). It does not activate or clear a `oneof`, and in Replace mode does not count as presence. By contrast, a known collection field (`WireArray` or `WireMap`) with a mismatched `ElementType`, `KeyType`, or `ValueType` at any nesting depth MUST fail with a parse error.
- **Blind decode (`DecodeBlind`):** Repeated occurrences of a field number and sibling elements inside nested containers MUST share compatible wire types (`WireBoolFalse` and `WireBoolTrue` share the boolean type). Every container constrains its own declared `ElementType` / `KeyType` / `ValueType` even when `Count = 0`; only unspecified deeper shapes beneath an empty nested container unify with non-empty siblings. Sibling `WireSubMsg` elements inside an array or map decode independently.

## 2. Prefix-Varint Encoding

Tags, variable-width integers, byte lengths, and collection counts use Prefix-Varints. Low bits of byte 0 determine total width (only 1, 2, 4, and 9 bytes exist):

| First byte | Width   | Capacity | Encoding              |
| ---------- | ------- | -------- | --------------------- |
| `xxxxxxx1` | 1 byte  | 7 bits   | `(v << 1) \| 1`       |
| `xxxxxx10` | 2 bytes | 14 bits  | `LE16((v << 2) \| 2)` |
| `xxxxx100` | 4 bytes | 29 bits  | `LE32((v << 3) \| 4)` |
| `00000000` | 9 bytes | 64 bits  | `0x00` + `LE64(v)`    |

- Any first byte with `(b & 0x07) == 0 && b != 0x00` is reserved and MUST be rejected.
- **Non-minimal widths:** Decoders MUST accept non-minimal Prefix-Varint widths (for example, `42` as `55` or `aa 00`). Single-pass encoders reserve a 2-byte slot (`0..16,383` bytes) for container `ByteLen`, serialize the body, and backpatch `LE16((byteLen << 2) | 2)` (widening to 4 or 9 bytes only if the body exceeds 16,383 bytes).
- **Determinism:** OmniBuf v1 has no cross-implementation canonical wire encoding. Deterministic and conformance encoders emit ascending field numbers and sorted map keys (backpatched lengths may still be non-minimal, and NaN payloads are written as supplied).

## 3. Signed Integers (ZigZag)

`WireSint (1)` ZigZag-encodes signed integers as Prefix-Varints (used by `int32`, `int64`, `sint32`, `sint64`, and enums):

- Encode: `u = uint64((n << 1) ^ (n >> 63))` (in C/C++, cast `n` to `uint64_t` before left shift).
- Decode: `n = int64(u >> 1) ^ -int64(u & 1)`.
- Examples: `0 -> 01`, `-1 -> 03`, `1 -> 05`, `-64 -> ff`, `64 -> 02 02`.
- `WireSfixed32 (6)` and `WireSfixed64 (7)` store raw little-endian two's-complement bits (no ZigZag).

## 4. Field Tags & 16 Wire Types

`Tag = (FieldNumber << 4) | WireType`, encoded as a Prefix-Varint.

- Valid field numbers: `1..536,870,911`. Field `#0` is reserved for `SchemaMeta` (`WireSubMsg = 12`).
- Protobuf's `19000..19999` reservation applies at schema-compile time only; wire-level decoders (`DecodeBlind`, `SchemaMeta` map keys, unknown-field skipping) MUST accept `19000..19999`.
- Minimum tag width: `#0..#7` = 1 byte, `#8..#1,023` = 2 bytes, `#1,024..#33,554,431` = 4 bytes, `#33,554,432..#536,870,911` = 9 bytes.

| Code | Wire Type       | Field Payload                                         | Protobuf Mapping                             |
| ---- | --------------- | ----------------------------------------------------- | -------------------------------------------- |
| 0    | `WireUint`      | `[Value: Prefix-Varint]`                              | `uint32`, `uint64`                           |
| 1    | `WireSint`      | `[ZigZag Value: Prefix-Varint]`                       | `int32`, `int64`, `sint32`, `sint64`, `enum` |
| 2    | `WireBoolFalse` | `0B` in tag (`1B` `0x00`/`0x01` in collections)       | `bool` (false / collection code)             |
| 3    | `WireBoolTrue`  | `0B` in tag (invalid in collections)                  | `bool` (true)                                |
| 4    | `WireFixed32`   | `4B` LE `uint32`                                      | `fixed32`                                    |
| 5    | `WireFixed64`   | `8B` LE `uint64`                                      | `fixed64`                                    |
| 6    | `WireSfixed32`  | `4B` LE `int32`                                       | `sfixed32`                                   |
| 7    | `WireSfixed64`  | `8B` LE `int64`                                       | `sfixed64`                                   |
| 8    | `WireFloat32`   | `4B` LE IEEE-754 `binary32`                           | `float`                                      |
| 9    | `WireFloat64`   | `8B` LE IEEE-754 `binary64`                           | `double`                                     |
| 10   | `WireString`    | `[ByteLen][UTF-8 bytes]`                              | `string`                                     |
| 11   | `WireBytes`     | `[ByteLen][Raw bytes]`                                | `bytes`                                      |
| 12   | `WireSubMsg`    | `[ByteLen][FieldStream]`                              | `message`                                    |
| 13   | `WireArray`     | `[ByteLen][ElementType: 1B][Count][Elements]`         | `repeated T`                                 |
| 14   | `WireMap`       | `[ByteLen][KeyType: 1B][ValueType: 1B][Count][Pairs]` | `map<K, V>`                                  |
| 15   | `WireExtended`  | `[ByteLen][ExtType: 1B][Payload]`                     | Reserved (no v1 codes assigned)              |

### Container Rules

- **`WireArray (13)`:** `ElementType` upper 4 bits MUST be zero; code `3` is invalid (boolean arrays use code `2` with 1-byte `0x00`/`0x01` elements). `Count` is mandatory even for empty arrays (`Count = 0` requires `ByteLen == 1 + len(Count)`). Length-prefixed elements (`10..15`) keep their own `ByteLen` prefix; fixed-width elements pack tightly with no padding.
- **`WireMap (14)`:** `KeyType` and `ValueType` upper 4 bits MUST be zero. Valid `KeyType` codes: `0, 1, 2, 4, 5, 6, 7, 10` (integers, bool, UTF-8 string). Valid `ValueType` codes: any code except `3`. `Count = 0` requires `ByteLen == 2 + len(Count)`. Deterministic/conformance encoders sort keys in unsigned UTF-8 byte order (`WireString`), numeric order (integers), and `false` before `true` (`bool`).
- **`WireExtended (15)`:** Requires `ByteLen >= 1`. Schema-aware decoders and scanners skip unknown extensions by `ByteLen`; blind readers return an unsupported-type error on top-level or non-empty `WireExtended` values (empty `Count = 0` containers are accepted).

### Floats & Signed Zero

- Codecs MUST preserve `-0.0` when present. Implicit-presence scalar omission checks for the all-zero `+0.0` bit pattern so `-0.0` is emitted on the wire and round-trips intact.
- Any NaN bit pattern (quiet or signaling) is valid on the wire and may canonicalize to a quiet NaN on round-trip.

## 5. Field #0 (`SchemaMeta`)

Written at `FieldNumber = 0`, `WireSubMsg = 12` (canonical tag `0x19`):

```proto
message SchemaMeta {
  string type_name = 1;                  // WireString (10)
  map<uint32, string> fields = 2;        // WireMap(0x00, 0x0A): field_num -> name
  map<uint32, SchemaMeta> children = 3;  // WireMap(0x00, 0x0C): field_num -> child meta
}
```

Key rules:

- Encoders SHOULD write Field #0 first; decoders MUST accept it at any position and across multiple blocks in concatenated packets.
- `FieldNumber = 0` with `WireType != 12` MUST be rejected at every nesting depth (including unknown submessages). `FieldNumber = 0` is forbidden inside `SchemaMeta` itself.
- Known `SchemaMeta` fields (`#1`, `#2`, `#3`) MUST reject mismatched wire types. Map keys in `#2 fields` and `#3 children` MUST lie in `1..536,870,911`.
- `children[N]` propagates recursively through arbitrarily nested `WireArray`/`WireMap` containers down to leaf `WireSubMsg` elements, merging with any inner message's own Field #0. **The inner message's Field #0 takes precedence over inherited `children[N]`**, even if the parent's Field #0 appears later in a concatenated packet.
- An empty string `""` in `fields` always falls back to `field_<N>` (never emits JSON key `""`). Blind decoders MUST reject if two present fields resolve to the same final name (after `field_<N>` fallback).
- Depth budget: Because `#2 fields` is a `WireMap` (`+1` depth), the deepest `SchemaMeta` with named fields sits at container depth `31` (default max depth `32`).

## 6. Validation, Splicing & Conformance

- **Bounds & overflow checks:** Require `byteLen <= remainingBytes` within the enclosing container. For fixed-width array elements of width `W` (bool `W = 1`), require `remainingBytes % W == 0` and `count == remainingBytes / W`. Before allocating variable-width arrays, require `count <= remainingBytes`. Before allocating maps, require `count <= remainingBytes / 2` (divide, never multiply untrusted counts).
- **UTF-8:** Every full-message decoder (`DecodeBlind`, schema-aware unmarshalers, wire splicers) MUST validate UTF-8 on every `WireString` in the packet, including unknown fields, unknown containers, mismatched-wire-type fields, and Field #0 blocks. Only lazy single-field header-hop readers may skip unread `WireString` payloads in `O(1)`.
- **Nesting depth:** Root starts at `0`. Each `WireSubMsg`, `WireArray`, and `WireMap` adds `+1`. Reject `depth > 32` by default.
- **Wire splicing (`Opaque<T>`):** Preserve untouched fields (including unknown fields and valid Field #0), deduplicate mutated fields, strip cleared fields and overwritten `oneof` siblings, adjust enclosing container lengths across Prefix-Varint boundaries, validate the source packet structurally, and never mutate an aliased source buffer.
- **Protobuf Editions (`1000..1002`):** Supports Editions 2023 (`1000`), 2024 (`1001`), and 2026 (`1002`). Rejects edition numbers outside `1000..1002` on `syntax = "editions"` files, `LEGACY_REQUIRED`/`required`, `TYPE_GROUP`, `utf8_validation = NONE`, and non-option payload extensions. Well-Known Types serialize as ordinary messages by field number.
- **`TIER_BLIND` JSON conformance:** Never emit `field_0` (Field #0-only packet outputs `{}`). Emit 64-bit integers with `|n| >= 2^53` as exact unquoted JSON numbers. Format finite non-zero floats in `1e-6 <= |x| < 1e21` in fixed-point decimal using shortest round-trip precision for `binary32` vs. `binary64`; emit `-0.0` as `-0`. Encode `WireBytes` as RFC 4648 base64 with `=` padding. Sort string map keys in unsigned UTF-8 byte order. Reject JSON-encoding `NaN` or `±Infinity`.

## 7. Complete Byte Example

Schema: `Node { uint32 id = 1; bool active = 3; Location location = 9; }` where `Location { string city = 3; uint32 rack = 4; }`.

Values: `id = 300`, `active = true`, `location = { city: "FRA", rack: 42 }` (15 bytes total):

```text
21 b2 04                  // #1 WireUint: id = 300 (tag (1<<4)|0 = 16 -> 0x21; 300 -> b2 04)
67                        // #3 WireBoolTrue: active = true (tag (3<<4)|3 = 51 -> 0x67, 0B payload)
72 02 1e 00               // #9 WireSubMsg: location, backpatched 2B ByteLen = 7 (1e 00)
  75 07 46 52 41          //   #3 WireString: city = "FRA" (len 3 -> 07, UTF-8 46 52 41)
  81 55                   //   #4 WireUint: rack = 42 (42 -> 55)
```
