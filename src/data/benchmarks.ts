import type { LanguageKey } from './languages';

export interface FormatStat {
  label: string;
  score: number;
}

export interface FormatProfile {
  key: string;
  name: string;
  url?: string;
  verdict?: string;
  stats: FormatStat[];
}

export interface BenchmarkRow {
  name: string;
  val: number;
  ops?: string;
  ratio?: string;
  sizeBytes?: number;
  highlight?: boolean;
  baseline?: boolean;
}

export interface BenchmarkCategory {
  title: string;
  unit: string;
  maxVal: number;
  methodology: string;
  rows: BenchmarkRow[];
}

export type EsBenchmarkRow = BenchmarkRow;
export type EsBenchmarkCategory = BenchmarkCategory;

export interface LanguageBenchmarkSuite {
  key: LanguageKey;
  label: string;
  shortLabel: string;
  headingPrefix: string;
  href: string;
  ctaLabel: string;
  competitorsLabel: string;
  heroSummaryHtml: string;
  categories: BenchmarkCategory[];
  butterflyEncodeRows: BenchmarkRow[];
  butterflyDecodeRows: BenchmarkRow[];
  hardwareLines: string[];
  environmentParagraphs: string[];
}

export const formatProfiles: Record<string, FormatProfile> = {
  omnibuf: {
    key: 'omnibuf',
    name: 'OmniBuf',
    verdict:
      "Each chart scores five things from our benchmark suite. Encode and Decode Speed measure turning native structs into bytes and reading every field back. Memory Efficiency reflects heap allocations (buffer reuse and zeroCopy strings keep Go allocations at zero). Wire Size is the byte length on the 11-field PeerUpdate packet. Field Lookup measures reading one nested field out of raw bytes: jumping by byte length beats scanning varints, though FlatBuffers and Cap'n Proto are still faster here since they jump straight to an offset.",
    stats: [
      { label: 'Wire Size', score: 94 },
      { label: 'Encode Speed', score: 100 },
      { label: 'Decode Speed', score: 100 },
      { label: 'Field Lookup', score: 78 },
      { label: 'Memory Efficiency', score: 98 },
    ],
  },
  protobuf: {
    key: 'protobuf',
    name: 'Protobuf',
    url: 'https://protobuf.dev/',
    verdict:
      'Protobuf is about 7% smaller on the wire (341 B vs 366 B) and has libraries for almost every language on earth. OmniBuf keeps the same .proto schemas and generated structs, encodes in a single pass (around 6x faster in Go), decodes around 5x faster, and does not need the .proto file to inspect a packet.',
    stats: [
      { label: 'Wire Size', score: 100 },
      { label: 'Encode Speed', score: 45 },
      { label: 'Decode Speed', score: 42 },
      { label: 'Field Lookup', score: 72 },
      { label: 'Memory Efficiency', score: 65 },
    ],
  },
  flatbuffers: {
    key: 'flatbuffers',
    name: 'FlatBuffers',
    url: 'https://flatbuffers.dev/',
    verdict:
      'FlatBuffers reads fields straight out of a buffer by vtable offset, making it tough to beat for plucking two fields out of a huge message. The catch is authoring .fbs schemas and constructing messages through a builder API. On normal Go structs or TypeScript objects, OmniBuf is 39% smaller on the wire and much faster to encode.',
    stats: [
      { label: 'Wire Size', score: 57 },
      { label: 'Encode Speed', score: 60 },
      { label: 'Decode Speed', score: 90 },
      { label: 'Field Lookup', score: 98 },
      { label: 'Memory Efficiency', score: 98 },
    ],
  },
  capnproto: {
    key: 'capnproto',
    name: "Cap'n Proto",
    url: 'https://capnproto.org/',
    verdict:
      "Cap'n Proto lays out messages in memory as fixed-offset pointer structures and has its own RPC protocol with promise pipelining. A single field read takes 6 ns in place. Serializing normal language structs still requires copying fields in and out of segment builders: OmniBuf is 35% smaller and several times faster to encode and decode.",
    stats: [
      { label: 'Wire Size', score: 61 },
      { label: 'Encode Speed', score: 56 },
      { label: 'Decode Speed', score: 68 },
      { label: 'Field Lookup', score: 95 },
      { label: 'Memory Efficiency', score: 72 },
    ],
  },
  msgpack: {
    key: 'msgpack',
    name: 'MessagePack',
    url: 'https://msgpack.org/',
    verdict:
      'MessagePack fits arbitrary, untyped maps that have no schema at all. As a binary JSON encoding, an array of structs still repeats the string field names inside every element. OmniBuf is 44% smaller (and still 4% smaller even with Field #0 field names turned on, since array field names are only written once) and much faster in both Go and JS.',
    stats: [
      { label: 'Wire Size', score: 52 },
      { label: 'Encode Speed', score: 15 },
      { label: 'Decode Speed', score: 18 },
      { label: 'Field Lookup', score: 42 },
      { label: 'Memory Efficiency', score: 25 },
    ],
  },
  json: {
    key: 'json',
    name: 'JSON',
    url: 'https://www.json.org/',
    verdict:
      'JSON is the only format here that works straight in curl and jq with no schema or tooling. Once JSON parsing or payload size becomes a bottleneck, OmniBuf keeps the same Go struct-tag workflow (and defineMessage in TypeScript) at less than half the wire size and a fraction of the CPU time.',
    stats: [
      { label: 'Wire Size', score: 42 },
      { label: 'Encode Speed', score: 12 },
      { label: 'Decode Speed', score: 10 },
      { label: 'Field Lookup', score: 10 },
      { label: 'Memory Efficiency', score: 38 },
    ],
  },
  avro: {
    key: 'avro',
    name: 'Apache Avro',
    url: 'https://avro.apache.org/',
    verdict:
      "Avro is everywhere in Kafka and Spark. Raw Avro strips out all field tags and byte lengths (making it 313 B vs OmniBuf's 366 B), which means you cannot decode a packet or even skip a single field unless the exact writer schema is loaded in memory. Avro container files (OCF) go the other way and embed the full JSON schema in the header (1,359 B).",
    stats: [
      { label: 'Wire Size', score: 98 },
      { label: 'Encode Speed', score: 58 },
      { label: 'Decode Speed', score: 66 },
      { label: 'Field Lookup', score: 48 },
      { label: 'Memory Efficiency', score: 78 },
    ],
  },
  parquet: {
    key: 'parquet',
    name: 'Apache Parquet',
    url: 'https://parquet.apache.org/',
    verdict:
      'Parquet is not in the single-message charts; it is a columnar file format meant for batch analytics over thousands of rows, not RPC packets. Even a 1-row Parquet file carries column chunks, page headers, and a multi-kilobyte Thrift footer. Parquet fits event batches in S3 for DuckDB or Spark; OmniBuf fits individual messages over the network.',
    stats: [
      { label: 'Wire Size', score: 15 },
      { label: 'Encode Speed', score: 8 },
      { label: 'Decode Speed', score: 10 },
      { label: 'Field Lookup', score: 20 },
      { label: 'Memory Efficiency', score: 20 },
    ],
  },
};

export const opponentKeys = [
  'protobuf',
  'flatbuffers',
  'capnproto',
  'avro',
  'parquet',
  'msgpack',
  'json',
] as const;

// Go results from omnibuf-go/testdata/benchmarks.json (Go 1.28rc1, Apple M1 Pro)
export const benchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      "Serializes the 11-field Go struct into a reused byte slice. FlatBuffers and Cap'n Proto times include building the buffer from the struct.",
    rows: [
      { name: 'OmniBuf (Generated)', val: 97, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 151 },
      { name: 'OmniBuf (Go Struct Tags)', val: 373, highlight: true },
      { name: 'Avro (Raw Binary)', val: 401 },
      { name: 'FlatBuffers', val: 560 },
      { name: 'Protobuf', val: 565 },
      { name: "Cap'n Proto", val: 699 },
      { name: 'JSON (encoding/json)', val: 1277 },
      { name: 'JSON (encoding/json/v2)', val: 1283 },
      { name: 'MessagePack', val: 1508 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 3500,
    methodology:
      'Unpacks and reads all 11 fields. Includes both zero-copy reuse (OmniBuf, vtprotobuf, FlatBuffers) and safe fresh-allocation decode (OmniBuf Safe Alloc, vtprotobuf Safe, official Protobuf).',
    rows: [
      { name: 'OmniBuf (Generated)', val: 102, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 158 },
      { name: 'FlatBuffers', val: 214 },
      { name: 'OmniBuf (Go Struct Tags)', val: 336, highlight: true },
      { name: 'OmniBuf (Safe Alloc)', val: 376, highlight: true },
      { name: 'Avro (Raw Binary)', val: 403 },
      { name: "Cap'n Proto", val: 545 },
      { name: 'Protobuf (vtprotobuf Safe)', val: 559 },
      { name: 'Protobuf', val: 893 },
      { name: 'MessagePack', val: 2067 },
      { name: 'JSON (encoding/json/v2)', val: 2396 },
      { name: 'JSON (encoding/json)', val: 3114 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1400,
    methodology:
      "Reads a nested string field directly from the raw byte slice. Cap'n Proto and FlatBuffers use offset tables; OmniBuf hops over preceding field headers by length.",
    rows: [
      { name: "Cap'n Proto", val: 5 },
      { name: 'FlatBuffers', val: 27 },
      { name: 'OmniBuf', val: 79, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 202 },
      { name: 'Avro (Raw Binary)', val: 465 },
      { name: 'MessagePack', val: 593 },
      { name: 'Protobuf', val: 941 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 5500,
    methodology:
      'Checks a nested city string, increments the 64-bit sequence counter, and returns the updated packet. OmniBuf splices the field in place; the others decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 220, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 353 },
      { name: 'FlatBuffers', val: 784 },
      { name: 'Avro (Raw Binary)', val: 833 },
      { name: "Cap'n Proto", val: 1394 },
      { name: 'Protobuf', val: 1563 },
      { name: 'MessagePack', val: 3740 },
      { name: 'JSON (encoding/json/v2)', val: 3750 },
      { name: 'JSON (encoding/json)', val: 4540 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 38000,
    methodology:
      'Serializes a 39 KiB packet whose 20 KiB and 18 KiB nested sub-messages exceed the 2-byte 16,383 B length reservation and trigger 2B-to-4B header shifts.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 651, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 701 },
      { name: 'FlatBuffers', val: 1129 },
      { name: 'OmniBuf (Go Struct Tags)', val: 1178, highlight: true },
      { name: 'Protobuf', val: 1722 },
      { name: 'Avro (Raw Binary)', val: 6254 },
      { name: "Cap'n Proto", val: 7305 },
      { name: 'MessagePack', val: 11429 },
      { name: 'JSON (encoding/json/v2)', val: 30584 },
      { name: 'JSON (encoding/json)', val: 32351 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 843, highlight: true, baseline: true },
      { name: 'Protobuf (vtprotobuf)', val: 2354 },
      { name: 'FlatBuffers', val: 3012 },
      { name: 'Avro (Raw Binary)', val: 5756 },
      { name: 'Protobuf', val: 6700 },
      { name: "Cap'n Proto", val: 7336 },
      { name: 'MessagePack', val: 23580 },
      { name: 'JSON (encoding/json/v2)', val: 30528 },
      { name: 'JSON (encoding/json)', val: 34120 },
    ],
  },
  {
    title: 'Packet Size on the Wire',
    unit: 'B',
    maxVal: 1400,
    methodology:
      'Encoded byte size for the 11-field PeerUpdate message. Raw Avro omits all tags and lengths (requiring the writer schema to read), and Avro OCF embeds the JSON schema header.',
    rows: [
      { name: 'Avro (Raw, No Field Tags)', val: 313 },
      { name: 'Protobuf', val: 341 },
      { name: 'OmniBuf', val: 365, highlight: true, baseline: true },
      { name: "Cap'n Proto", val: 560 },
      { name: 'FlatBuffers', val: 600 },
      { name: 'OmniBuf (With Field #0 Names)', val: 630, highlight: true },
      { name: 'MessagePack', val: 656 },
      { name: 'JSON', val: 803 },
      { name: 'Avro OCF (With Schema Header)', val: 1359 },
    ],
  },
];

// TypeScript results from omnibuf-es/testdata/benchmarks.json (Node.js v26.13.1)
export const esBenchmarkCategories: EsBenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 5000,
    methodology: 'Serializes the 11-field PeerUpdate object into a fresh Uint8Array (366 B).',
    rows: [
      {
        name: 'OmniBuf',
        val: 736,
        ops: '1,358,132 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'protobufjs', val: 1211, ops: '825,786 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 1493, ops: '669,788 ops/s', sizeBytes: 791 },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 2159, ops: '463,090 ops/s', sizeBytes: 341 },
      { name: '@msgpack/msgpack', val: 3318, ops: '301,373 ops/s', sizeBytes: 622 },
      { name: 'google-protobuf', val: 4210, ops: '237,533 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 4000,
    methodology: 'Decodes Uint8Array into a fresh PeerUpdate object and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf', val: 635, ops: '1,574,693 ops/s', highlight: true, baseline: true },
      { name: 'protobufjs', val: 1706, ops: '586,093 ops/s' },
      { name: 'JSON', val: 1867, ops: '535,504 ops/s' },
      { name: '@msgpack/msgpack', val: 2629, ops: '380,434 ops/s' },
      { name: 'google-protobuf', val: 2649, ops: '377,475 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 3182, ops: '314,297 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 3500,
    methodology:
      'Reads a nested city string from a Uint8Array. The other JS libraries decode the whole message first; OmniBuf skips earlier fields by byte length.',
    rows: [
      { name: 'OmniBuf', val: 247, ops: '4,046,221 ops/s', highlight: true, baseline: true },
      { name: 'protobufjs', val: 1113, ops: '898,493 ops/s' },
      { name: 'JSON', val: 1702, ops: '587,443 ops/s' },
      { name: 'google-protobuf', val: 2544, ops: '393,057 ops/s' },
      { name: '@msgpack/msgpack', val: 2559, ops: '390,758 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 3002, ops: '333,095 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 8000,
    methodology:
      'Checks a nested city string, increments the sequence number from the packet, and returns an updated Uint8Array.',
    rows: [
      { name: 'OmniBuf', val: 1150, ops: '869,476 ops/s', highlight: true, baseline: true },
      { name: 'JSON', val: 2734, ops: '365,786 ops/s' },
      { name: 'protobufjs', val: 3079, ops: '324,756 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 5854, ops: '170,813 ops/s' },
      { name: '@msgpack/msgpack', val: 6285, ops: '159,106 ops/s' },
      { name: 'google-protobuf', val: 7020, ops: '142,444 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 100000,
    methodology:
      'Serializes a 39 KiB packet whose 20 KiB and 18 KiB nested messages exceed the 2-byte 16,383 B length reservation.',
    rows: [
      {
        name: 'OmniBuf',
        val: 4031,
        ops: '248,052 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf', val: 11496, ops: '86,983 ops/s', sizeBytes: 39227 },
      { name: 'protobufjs', val: 12879, ops: '77,644 ops/s', sizeBytes: 39227 },
      {
        name: '@bufbuild/protobuf (protobuf-es)',
        val: 17965,
        ops: '55,663 ops/s',
        sizeBytes: 39227,
      },
      { name: 'JSON', val: 19248, ops: '51,954 ops/s', sizeBytes: 39669 },
      { name: '@msgpack/msgpack', val: 88270, ops: '11,329 ops/s', sizeBytes: 39504 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 90000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries and emits an updated Uint8Array.',
    rows: [
      { name: 'OmniBuf', val: 4802, ops: '208,265 ops/s', highlight: true, baseline: true },
      { name: 'protobufjs', val: 18916, ops: '52,865 ops/s' },
      { name: 'JSON', val: 21756, ops: '45,965 ops/s' },
      { name: '@bufbuild/protobuf (protobuf-es)', val: 26698, ops: '37,456 ops/s' },
      { name: 'google-protobuf', val: 27120, ops: '36,873 ops/s' },
      { name: '@msgpack/msgpack', val: 78831, ops: '12,685 ops/s' },
    ],
  },
];

// Rust results from omnibuf-rs/testdata/benchmarks.json (rustc 1.101.0)
export const rsBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 900,
    methodology: 'Serializes PeerUpdate into a freshly allocated Vec<u8> across every library.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 67,
        ops: '14,850,326 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (#[derive(OmniBuf)])',
        val: 69,
        ops: '14,479,996 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'buffa (Protobuf)', val: 172, ops: '5,823,537 ops/s', sizeBytes: 341 },
      { name: 'prost (Protobuf)', val: 241, ops: '4,144,010 ops/s', sizeBytes: 341 },
      { name: 'rmp-serde (MessagePack)', val: 634, ops: '1,576,871 ops/s', sizeBytes: 626 },
      { name: 'serde_json', val: 779, ops: '1,283,901 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1400,
    methodology:
      'Unpacks &[u8] and reads all 11 fields. Includes both zero-allocation struct reuse (OmniBuf unmarshal_omnibuf / decode_into, buffa clear + merge_from_slice, prost clear + merge) and fresh zero-copy borrowed views (OmniBuf PeerUpdateBorrowed vs buffa PeerUpdateView).',
    rows: [
      {
        name: 'OmniBuf (#[derive(OmniBuf)])',
        val: 75,
        ops: '13,305,078 ops/s',
        highlight: true,
      },
      {
        name: 'OmniBuf (Generated)',
        val: 76,
        ops: '13,206,769 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Zero-Copy Borrowed)',
        val: 142,
        ops: '7,048,632 ops/s',
        highlight: true,
      },
      { name: 'buffa (Zero-Copy View)', val: 336, ops: '2,978,708 ops/s' },
      { name: 'buffa (Protobuf)', val: 423, ops: '2,364,144 ops/s' },
      { name: 'prost (Protobuf)', val: 562, ops: '1,777,911 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 869, ops: '1,151,279 ops/s' },
      { name: 'serde_json', val: 1269, ops: '788,325 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1400,
    methodology:
      'Borrows a nested &str directly from &[u8] via OpaquePeerUpdate vs buffa PeerUpdateView vs full decode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 76,
        ops: '13,207,342 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'buffa (Protobuf)', val: 325, ops: '3,081,471 ops/s' },
      { name: 'prost (Protobuf)', val: 681, ops: '1,468,942 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 958, ops: '1,043,361 ops/s' },
      { name: 'serde_json', val: 1257, ops: '795,392 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 2300,
    methodology:
      'Checks a nested city string and splices an incremented 64-bit sequence counter into &[u8] vs decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 221,
        ops: '4,530,498 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'buffa (Protobuf)', val: 694, ops: '1,440,286 ops/s' },
      { name: 'prost (Protobuf)', val: 924, ops: '1,082,127 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 1524, ops: '656,363 ops/s' },
      { name: 'serde_json', val: 2085, ops: '479,654 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 16000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 4-byte container length pre-sizing vs two-pass sizing in buffa and prost.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 884,
        ops: '1,131,031 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'buffa (Protobuf)', val: 886, ops: '1,128,655 ops/s', sizeBytes: 39227 },
      {
        name: 'OmniBuf (#[derive(OmniBuf)])',
        val: 1001,
        ops: '999,321 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'prost (Protobuf)', val: 1076, ops: '929,531 ops/s', sizeBytes: 39227 },
      { name: 'rmp-serde (MessagePack)', val: 1643, ops: '608,602 ops/s', sizeBytes: 39508 },
      { name: 'serde_json', val: 14454, ops: '69,186 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 17000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 1850,
        ops: '540,526 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'buffa (Protobuf)', val: 3482, ops: '287,169 ops/s' },
      { name: 'prost (Protobuf)', val: 4059, ops: '246,395 ops/s' },
      { name: 'rmp-serde (MessagePack)', val: 6527, ops: '153,217 ops/s' },
      { name: 'serde_json', val: 15315, ops: '65,294 ops/s' },
    ],
  },
];

// Python results from omnibuf-py/testdata/benchmarks.json (Python 3.14.5, rustc 1.101.0)
export const pyBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 6000,
    methodology:
      'Serializes PeerUpdate into fresh bytes across native Rust and C extensions (omnibuf, upb, protobuf-py, msgspec, msgpack, stdlib json).',
    rows: [
      { name: 'OmniBuf (Generated)', val: 367, sizeBytes: 366, highlight: true, baseline: true },
      { name: 'OmniBuf (@dataclass)', val: 367, sizeBytes: 366, highlight: true },
      { name: 'google.protobuf (upb)', val: 456, sizeBytes: 341 },
      { name: 'msgspec', val: 637, sizeBytes: 634 },
      { name: 'protobuf-py', val: 939, sizeBytes: 341 },
      { name: 'msgpack', val: 1677, sizeBytes: 634 },
      { name: 'json (stdlib)', val: 4842, sizeBytes: 874 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 7000,
    methodology:
      'Decodes bytes and reads all 11 fields in Python. Accessing every field forces upb to materialize Python strings and sub-messages out of its C arena.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 1753, highlight: true, baseline: true },
      { name: 'OmniBuf (@dataclass)', val: 1753, highlight: true },
      { name: 'msgspec', val: 2174 },
      { name: 'protobuf-py', val: 3246 },
      { name: 'msgpack', val: 4072 },
      { name: 'google.protobuf (upb)', val: 4418 },
      { name: 'json (stdlib)', val: 6171 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 6000,
    methodology: 'OpaquePeerUpdate header-hop lookup vs native C and Rust extension decode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 470, highlight: true, baseline: true },
      { name: 'google.protobuf (upb)', val: 985 },
      { name: 'msgspec', val: 1216 },
      { name: 'protobuf-py', val: 2252 },
      { name: 'msgpack', val: 2861 },
      { name: 'json (stdlib)', val: 4828 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 11000,
    methodology:
      'Checks a nested city string and splices an updated sequence number vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 765, highlight: true, baseline: true },
      { name: 'google.protobuf (upb)', val: 1572 },
      { name: 'msgspec', val: 1840 },
      { name: 'protobuf-py', val: 3261 },
      { name: 'msgpack', val: 4525 },
      { name: 'json (stdlib)', val: 9953 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 75000,
    methodology:
      'Serializes a 39 KiB packet whose 20 KiB and 18 KiB nested strings trigger 4-byte container length pre-sizing.',
    rows: [
      { name: 'OmniBuf (@dataclass)', val: 1736, sizeBytes: 39256, highlight: true },
      { name: 'OmniBuf (Generated)', val: 1866, sizeBytes: 39256, highlight: true, baseline: true },
      { name: 'msgspec', val: 1920, sizeBytes: 39516 },
      { name: 'google.protobuf (upb)', val: 2447, sizeBytes: 39227 },
      { name: 'msgpack', val: 3051, sizeBytes: 39516 },
      { name: 'protobuf-py', val: 3352, sizeBytes: 39227 },
      { name: 'json (stdlib)', val: 70053, sizeBytes: 39752 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 75000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 2366, highlight: true, baseline: true },
      { name: 'google.protobuf (upb)', val: 4940 },
      { name: 'msgspec', val: 7175 },
      { name: 'protobuf-py', val: 13614 },
      { name: 'msgpack', val: 19011 },
      { name: 'json (stdlib)', val: 65183 },
    ],
  },
];

// C++20 results from omnibuf-cpp/testdata/benchmarks.json (Apple Clang 21.0.0 -O3, libprotobuf 36.2)
export const cppBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 480,
    methodology:
      'Serializes PeerUpdate into a reused byte buffer across generated OmniBuf, reflected C++ structs, official libprotobuf, and JSON.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 65,
        ops: '15,467,438 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (C++ Struct)',
        val: 138,
        ops: '7,244,092 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 220, ops: '4,540,691 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 418, ops: '2,392,041 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1050,
    methodology:
      'Decodes PeerUpdate into a reused struct (zero-copy PeerUpdateBorrowed for generated code) and touches all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 85,
        ops: '11,762,887 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (C++ Struct)', val: 163, ops: '6,142,868 ops/s', highlight: true },
      { name: 'Protobuf (libprotobuf)', val: 342, ops: '2,921,788 ops/s' },
      { name: 'JSON', val: 918, ops: '1,089,390 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1050,
    methodology:
      'Returns std::string_view into the packet via OpaquePeerUpdate vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 47,
        ops: '21,395,135 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 349, ops: '2,863,621 ops/s' },
      { name: 'JSON', val: 909, ops: '1,100,154 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 176,
        ops: '5,680,734 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 565, ops: '1,769,148 ops/s' },
      { name: 'JSON', val: 1329, ops: '752,671 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 44000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion vs Protobuf two-pass sizing.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 1214,
        ops: '823,839 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (C++ Struct)',
        val: 1284,
        ops: '779,120 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 2821, ops: '354,473 ops/s', sizeBytes: 39227 },
      { name: 'JSON', val: 38780, ops: '25,787 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 30000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via single-pass Opaque sub-message splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 641,
        ops: '1,559,248 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 3493, ops: '286,283 ops/s', sizeBytes: 21923 },
      { name: 'JSON', val: 26614, ops: '37,574 ops/s', sizeBytes: 23914 },
    ],
  },
];

// Java results from omnibuf-java/testdata/benchmarks.json (OpenJDK 25.0.5, protobuf-java 4.37.1)
export const javaBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1900,
    methodology:
      'Serializes PeerUpdate into a fresh byte[] across generated OmniBuf, protobuf-java 4.37.1 (with cached memoizedSize), FlatBuffers, and Jackson.',
    rows: [
      { name: 'Protobuf (protobuf-java)', val: 187, ops: '5,346,336 ops/s', sizeBytes: 341 },
      {
        name: 'OmniBuf (Generated)',
        val: 195,
        ops: '5,122,604 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (@OmniBufField)',
        val: 468,
        ops: '2,134,561 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'FlatBuffers', val: 785, ops: '1,273,674 ops/s', sizeBytes: 600 },
      {
        name: 'OmniBuf (Protobuf)',
        val: 1012,
        ops: '988,588 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'JSON (Jackson)', val: 1449, ops: '690,082 ops/s', sizeBytes: 803 },
      { name: 'MessagePack (Jackson)', val: 1699, ops: '588,426 ops/s', sizeBytes: 626 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2600,
    methodology:
      'Decodes byte[] into a fresh PeerUpdate object and reads all 11 fields (with full byte-for-byte checksum parity verified before timing).',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 252,
        ops: '3,965,116 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'FlatBuffers', val: 508, ops: '1,966,634 ops/s' },
      { name: 'OmniBuf (@OmniBufField)', val: 667, ops: '1,498,287 ops/s', highlight: true },
      { name: 'Protobuf (protobuf-java)', val: 856, ops: '1,168,903 ops/s' },
      { name: 'OmniBuf (Protobuf)', val: 1871, ops: '534,533 ops/s', highlight: true },
      { name: 'JSON (Jackson)', val: 2002, ops: '499,442 ops/s' },
      { name: 'MessagePack (Jackson)', val: 2370, ops: '421,923 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2600,
    methodology:
      'Reads a nested city string via FlatBuffers vtables or OpaquePeerUpdate vs full decode.',
    rows: [
      { name: 'FlatBuffers', val: 18, ops: '54,879,814 ops/s' },
      {
        name: 'OmniBuf (Generated)',
        val: 132,
        ops: '7,557,941 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 836, ops: '1,196,515 ops/s' },
      { name: 'JSON (Jackson)', val: 1994, ops: '501,553 ops/s' },
      { name: 'MessagePack (Jackson)', val: 2338, ops: '427,685 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4600,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 235,
        ops: '4,259,628 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 1043, ops: '958,328 ops/s' },
      { name: 'FlatBuffers', val: 1111, ops: '900,042 ops/s' },
      { name: 'JSON (Jackson)', val: 3359, ops: '297,707 ops/s' },
      { name: 'MessagePack (Jackson)', val: 4236, ops: '236,048 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 100000,
    methodology:
      'Serializes a 39 KiB packet with >16 KiB nested strings. Direct exact-sized OmniBuf encoding beats immutable protobuf-java even with cached ByteString bytes.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 3381,
        ops: '295,799 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 3750, ops: '266,644 ops/s', sizeBytes: 39227 },
      {
        name: 'OmniBuf (@OmniBufField)',
        val: 4118,
        ops: '242,864 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      {
        name: 'OmniBuf (Protobuf)',
        val: 4800,
        ops: '208,312 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'JSON (Jackson)', val: 49022, ops: '20,399 ops/s', sizeBytes: 39681 },
      { name: 'FlatBuffers', val: 59743, ops: '16,738 ops/s', sizeBytes: 39488 },
      { name: 'MessagePack (Jackson)', val: 91663, ops: '10,910 ops/s', sizeBytes: 39508 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 72000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 2400,
        ops: '416,582 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-java)', val: 19018, ops: '52,581 ops/s' },
      { name: 'FlatBuffers', val: 35902, ops: '27,853 ops/s' },
      { name: 'JSON (Jackson)', val: 38519, ops: '25,961 ops/s' },
      { name: 'MessagePack (Jackson)', val: 66318, ops: '15,079 ops/s' },
    ],
  },
];

// C# results from omnibuf-cs/testdata/benchmarks.json (.NET 8.0.29)
export const csBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1000,
    methodology: 'Serializes PeerUpdate into a fresh byte[] on .NET 8 RyuJIT.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 163, sizeBytes: 366, highlight: true, baseline: true },
      { name: 'OmniBuf ([OmniBufField])', val: 270, sizeBytes: 366, highlight: true },
      { name: 'MessagePack-CSharp', val: 487, sizeBytes: 626 },
      { name: 'Google.Protobuf', val: 496, sizeBytes: 341 },
      { name: 'System.Text.Json', val: 900, sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 3000,
    methodology:
      'Decodes ReadOnlySpan<byte> into a fresh PeerUpdate instance and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 303, highlight: true, baseline: true },
      { name: 'OmniBuf ([OmniBufField])', val: 517, highlight: true },
      { name: 'Google.Protobuf', val: 712 },
      { name: 'MessagePack-CSharp', val: 1033 },
      { name: 'System.Text.Json', val: 2550 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 3000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 108, highlight: true, baseline: true },
      { name: 'Google.Protobuf', val: 657 },
      { name: 'MessagePack-CSharp', val: 964 },
      { name: 'System.Text.Json', val: 2470 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 290, highlight: true, baseline: true },
      { name: 'Google.Protobuf', val: 1190 },
      { name: 'MessagePack-CSharp', val: 1455 },
      { name: 'System.Text.Json', val: 3402 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 25000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 3575, sizeBytes: 39256, highlight: true, baseline: true },
      { name: 'OmniBuf ([OmniBufField])', val: 4492, sizeBytes: 39256, highlight: true },
      { name: 'MessagePack-CSharp', val: 4862, sizeBytes: 39508 },
      { name: 'System.Text.Json', val: 7001, sizeBytes: 39681 },
      { name: 'Google.Protobuf', val: 20910, sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 19000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 3773, highlight: true, baseline: true },
      { name: 'MessagePack-CSharp', val: 7210 },
      { name: 'Google.Protobuf', val: 15768 },
      { name: 'System.Text.Json', val: 16486 },
    ],
  },
];

// Swift results from omnibuf-swift/testdata/benchmarks.json (Swift 6.3.2, Apple M1 Pro)
export const swiftBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 17000,
    methodology: 'Serializes PeerUpdate into a fresh byte buffer in Swift 6 release mode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 273, sizeBytes: 365, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 1054, sizeBytes: 341 },
      { name: 'OmniBuf (Struct Schema)', val: 2053, sizeBytes: 365, highlight: true },
      { name: 'JSON (Foundation)', val: 14104, sizeBytes: 791 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 18000,
    methodology: 'Decodes raw bytes into a fresh PeerUpdate value and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 736, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 1731 },
      { name: 'OmniBuf (Struct Schema)', val: 4572, highlight: true },
      { name: 'JSON (Foundation)', val: 15986 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 18000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 114, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 1780 },
      { name: 'JSON (Foundation)', val: 16094 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 35000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 399, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 2918 },
      { name: 'JSON (Foundation)', val: 30922 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 100000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 1707, sizeBytes: 39255, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 2560, sizeBytes: 39227 },
      { name: 'OmniBuf (Struct Schema)', val: 5240, sizeBytes: 39255, highlight: true },
      { name: 'JSON (Foundation)', val: 89033, sizeBytes: 39669 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 160000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 1166, highlight: true, baseline: true },
      { name: 'SwiftProtobuf', val: 13709 },
      { name: 'JSON (Foundation)', val: 144223 },
    ],
  },
];

// Dart results from omnibuf-dart/testdata/benchmarks.json (Dart 3.14.1 AOT, Apple M1 Pro)
export const dartBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 10000,
    methodology: 'Serializes PeerUpdate into a fresh Uint8List in Dart 3 AOT native binary.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 642, sizeBytes: 365, highlight: true, baseline: true },
      { name: 'OmniBuf (Schema)', val: 1211, sizeBytes: 365, highlight: true },
      { name: 'package:protobuf', val: 3360, sizeBytes: 343 },
      { name: 'dart:convert (JSON)', val: 8515, sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 5000,
    methodology: 'Decodes Uint8List into a fresh PeerUpdate object and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Generated)', val: 803, highlight: true, baseline: true },
      { name: 'OmniBuf (Schema)', val: 2030, highlight: true },
      { name: 'package:protobuf', val: 2248 },
      { name: 'dart:convert (JSON)', val: 4250 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 5000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      { name: 'OmniBuf (Opaque)', val: 299, highlight: true, baseline: true },
      { name: 'package:protobuf', val: 2215 },
      { name: 'dart:convert (JSON)', val: 4205 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 13000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 1161, highlight: true, baseline: true },
      { name: 'package:protobuf', val: 4714 },
      { name: 'dart:convert (JSON)', val: 11469 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 160000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Generated)',
        val: 38567,
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'package:protobuf', val: 91042, sizeBytes: 39229 },
      { name: 'dart:convert (JSON)', val: 143719, sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 140000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Opaque Splice)', val: 30457, highlight: true, baseline: true },
      { name: 'package:protobuf', val: 67909 },
      { name: 'dart:convert (JSON)', val: 120838 },
    ],
  },
];

// PHP results from omnibuf-php/testdata/benchmarks.json (PHP 8.6.0, rustc 1.101.0, Apple M1 Pro)
export const phpBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 100000,
    methodology:
      'Serializes PeerUpdate into a PHP binary string on PHP 8.6 via the public PHP APIs (marshalOmnibuf / OmniBuf::marshal) with the optional 100% Rust ext-omnibuf extension, PECL google/protobuf (C ext), pure-PHP OmniBuf, pure-PHP google/protobuf, and stdlib JSON.',
    rows: [
      { name: 'OmniBuf (ext-omnibuf)', val: 344, sizeBytes: 365, highlight: true, baseline: true },
      { name: 'OmniBuf Attributes (ext-omnibuf)', val: 389, sizeBytes: 366, highlight: true },
      { name: 'google/protobuf (C ext)', val: 394, sizeBytes: 341 },
      { name: 'JSON (stdlib)', val: 1395, sizeBytes: 803 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 4627, sizeBytes: 365, highlight: true },
      { name: 'OmniBuf (Pure PHP Attributes)', val: 11970, sizeBytes: 366, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 89342, sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 55000,
    methodology: 'Decodes a binary string into a fresh PeerUpdate object and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (ext-omnibuf)', val: 1669, highlight: true, baseline: true },
      { name: 'OmniBuf Attributes (ext-omnibuf)', val: 1756, highlight: true },
      { name: 'google/protobuf (C ext)', val: 3612 },
      { name: 'JSON (stdlib)', val: 4265 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 16399, highlight: true },
      { name: 'OmniBuf (Pure PHP Attributes)', val: 25560, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 49880 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 55000,
    methodology: 'Reads a nested city string via OpaquePeerUpdate vs full message decode.',
    rows: [
      { name: 'OmniBuf (ext-omnibuf)', val: 400, highlight: true, baseline: true },
      { name: 'google/protobuf (C ext)', val: 826 },
      { name: 'JSON (stdlib)', val: 3813 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 6016, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 46924 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 160000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OpaquePeerUpdate vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (ext-omnibuf)', val: 879, highlight: true, baseline: true },
      { name: 'google/protobuf (C ext)', val: 1329 },
      { name: 'JSON (stdlib)', val: 5096 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 15471, highlight: true },
      { name: 'google/protobuf (pure PHP)', val: 140489 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 1300000,
    methodology:
      'Serializes a 39 KiB packet with >16 KiB nested sub-messages across ext-omnibuf, PECL google/protobuf (C ext), pure PHP, and JSON.',
    rows: [
      {
        name: 'OmniBuf (ext-omnibuf)',
        val: 1480,
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf Attributes (ext-omnibuf)', val: 1540, sizeBytes: 39256, highlight: true },
      { name: 'google/protobuf (C ext)', val: 2071, sizeBytes: 39227 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 8491, sizeBytes: 39255, highlight: true },
      { name: 'OmniBuf (Pure PHP Attributes)', val: 17505, sizeBytes: 39256, highlight: true },
      { name: 'JSON (stdlib)', val: 23444, sizeBytes: 39681 },
      { name: 'google/protobuf (pure PHP)', val: 1157967, sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 1300000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (ext-omnibuf)', val: 4782, highlight: true, baseline: true },
      { name: 'google/protobuf (C ext)', val: 5665 },
      { name: 'OmniBuf (Pure PHP Generated)', val: 14783, highlight: true },
      { name: 'JSON (stdlib)', val: 30647 },
      { name: 'google/protobuf (pure PHP)', val: 1135498 },
    ],
  },
];

// Elixir results from omnibuf-elixir/testdata/benchmarks.json (Elixir 1.18.6 / OTP 27, rustc 1.101.0, Apple M1 Pro)
export const elixirBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 7000,
    methodology:
      'Serializes PeerUpdate to a flat binary on BEAM OTP 27 across optional Rustler NIF (omnibuf-rs), pure-Elixir iodata, OTP 27 :json (stdlib), Jason JSON, and elixir-protobuf.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 967, sizeBytes: 358, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 2275, sizeBytes: 358, highlight: true },
      { name: 'OTP :json (stdlib)', val: 3604, sizeBytes: 803 },
      { name: 'Jason (JSON)', val: 4938, sizeBytes: 803 },
      { name: 'elixir-protobuf', val: 5861, sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 7000,
    methodology: 'Decodes a binary into a fresh PeerUpdate struct and reads all 11 fields.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 1590, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 4332, highlight: true },
      { name: 'elixir-protobuf', val: 4340 },
      { name: 'OTP :json (stdlib)', val: 4528 },
      { name: 'Jason (JSON)', val: 5731 },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 7000,
    methodology: 'Reads a nested city string via PeerUpdate.Opaque vs full message decode.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 408, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 1459, highlight: true },
      { name: 'elixir-protobuf', val: 4384 },
      { name: 'OTP :json (stdlib)', val: 4588 },
      { name: 'Jason (JSON)', val: 5783 },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 14000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via zero-copy BEAM sub-binaries vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 1114, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 3545, highlight: true },
      { name: 'OTP :json (stdlib)', val: 8380 },
      { name: 'elixir-protobuf', val: 10336 },
      { name: 'Jason (JSON)', val: 10890 },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 120000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 3037, sizeBytes: 39250, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 3086, sizeBytes: 39250, highlight: true },
      { name: 'OTP :json (stdlib)', val: 31390, sizeBytes: 39681 },
      { name: 'Jason (JSON)', val: 81396, sizeBytes: 39681 },
      { name: 'elixir-protobuf', val: 105097, sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 120000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      { name: 'OmniBuf (Rust NIF)', val: 5157, highlight: true, baseline: true },
      { name: 'OmniBuf (Pure Elixir)', val: 6430, highlight: true },
      { name: 'OTP :json (stdlib)', val: 53656 },
      { name: 'Jason (JSON)', val: 86120 },
      { name: 'elixir-protobuf', val: 101866 },
    ],
  },
];

// C99 Nano results from omnibuf-nano/testdata/benchmarks.json (Apple Clang -O3, Apple M1 Pro)
export const nanoBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2000,
    methodology:
      'Serializes a static 976-byte PeerUpdate C99 struct into a fixed stack buffer (zero malloc) using descriptor tables in RODATA, comparing omnibuf-nano against nanopb 0.4.9.1.',
    rows: [
      { name: 'OmniBuf Nano (C99)', val: 778, sizeBytes: 365, highlight: true, baseline: true },
      { name: 'nanopb (C99)', val: 1418, sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1500,
    methodology:
      'Zero-initializes and decodes a full 11-field PeerUpdate packet into a static 976-byte C99 struct using streaming input callbacks.',
    rows: [
      { name: 'OmniBuf Nano (C99)', val: 972, highlight: true, baseline: true },
      { name: 'nanopb (C99)', val: 1194 },
    ],
  },
];

// Ruby results from omnibuf-rb/testdata/benchmarks.json (Ruby 3.4.4, Apple M1 Pro)
export const rbBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 32000,
    methodology:
      'Serializes PeerUpdate into a binary Ruby string across the prebuilt Rust native extension, google-protobuf (C ext), stdlib JSON, and pure-Ruby OmniBuf.',
    rows: [
      { name: 'google-protobuf (C ext)', val: 504, ops: '1,982,429 ops/s', sizeBytes: 341 },
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 819,
        ops: '1,221,244 ops/s',
        sizeBytes: 365,
        highlight: true,
        baseline: true,
      },
      { name: 'JSON (stdlib)', val: 1140, ops: '877,131 ops/s', sizeBytes: 803 },
      {
        name: 'OmniBuf (Pure Ruby)',
        val: 29867,
        ops: '33,482 ops/s',
        sizeBytes: 365,
        highlight: true,
      },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 65000,
    methodology: 'Decodes raw bytes into a fresh Ruby PeerUpdate instance and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 3571,
        ops: '280,021 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'JSON (stdlib)', val: 4884, ops: '204,738 ops/s' },
      { name: 'google-protobuf (C ext)', val: 11094, ops: '90,139 ops/s' },
      { name: 'OmniBuf (Pure Ruby)', val: 61895, ops: '16,156 ops/s', highlight: true },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 12000,
    methodology: 'Reads a nested city string via OmniBuf::Opaque header hopping vs full decode.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 668,
        ops: '1,495,999 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 2091, ops: '478,305 ops/s' },
      { name: 'JSON (stdlib)', val: 3168, ops: '315,610 ops/s' },
      { name: 'OmniBuf (Pure Ruby)', val: 10862, ops: '92,061 ops/s', highlight: true },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 30000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OmniBuf::Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 1153,
        ops: '867,529 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 2769, ops: '361,179 ops/s' },
      { name: 'JSON (stdlib)', val: 4480, ops: '223,193 ops/s' },
      { name: 'OmniBuf (Pure Ruby)', val: 27859, ops: '35,896 ops/s', highlight: true },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 42000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 2558,
        ops: '390,865 ops/s',
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 2858, ops: '349,879 ops/s', sizeBytes: 39227 },
      { name: 'JSON (stdlib)', val: 6065, ops: '164,874 ops/s', sizeBytes: 39681 },
      {
        name: 'OmniBuf (Pure Ruby)',
        val: 38798,
        ops: '25,774 ops/s',
        sizeBytes: 39255,
        highlight: true,
      },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 40000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Native Rust Ext)',
        val: 3607,
        ops: '277,240 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'google-protobuf (C ext)', val: 7853, ops: '127,333 ops/s' },
      { name: 'JSON (stdlib)', val: 16618, ops: '60,177 ops/s' },
      { name: 'OmniBuf (Pure Ruby)', val: 36485, ops: '27,409 ops/s', highlight: true },
    ],
  },
];

// Zig results from omnibuf-zig/testdata/benchmarks.json (Zig 0.17.1 ReleaseFast, zig-protobuf v7.0.0, Apple M1 Pro)
export const zigBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1100,
    methodology:
      'Serializes PeerUpdate in Zig ReleaseFast using comptime struct codecs and @Vector SIMD into a reused buffer against zig-protobuf v7.0.0 and std.json.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 59,
        ops: '16,903,626 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 252, ops: '3,975,568 ops/s', sizeBytes: 341 },
      { name: 'JSON (std.json)', val: 984, ops: '1,016,207 ops/s', sizeBytes: 824 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2600,
    methodology:
      'Decodes raw wire bytes into a Zig PeerUpdate struct using a symmetrical request-scoped arena across OmniBuf, zig-protobuf, and std.json, reading all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 66,
        ops: '15,052,528 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 388, ops: '2,580,096 ops/s' },
      { name: 'JSON (std.json)', val: 2401, ops: '416,531 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2600,
    methodology:
      'Borrows a nested city slice via zero-copy Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 43,
        ops: '23,071,942 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 391, ops: '2,555,276 ops/s' },
      { name: 'JSON (std.json)', val: 2377, ops: '420,759 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 4200,
    methodology:
      'Checks a nested city string and splices an updated sequence counter in place via Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 81,
        ops: '12,375,879 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 739, ops: '1,352,813 ops/s' },
      { name: 'JSON (std.json)', val: 3812, ops: '262,335 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 32000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B length header expansion.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 1129,
        ops: '885,547 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 2634, ops: '379,709 ops/s', sizeBytes: 39227 },
      { name: 'JSON (std.json)', val: 28826, ops: '34,690 ops/s', sizeBytes: 39702 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 30000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Zig Comptime)',
        val: 625,
        ops: '1,600,018 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (zig-protobuf)', val: 3353, ops: '298,199 ops/s', sizeBytes: 21923 },
      { name: 'JSON (std.json)', val: 27343, ops: '36,572 ops/s', sizeBytes: 23935 },
    ],
  },
];

// Blood results from omnibuf-blood/testdata/benchmarks.json (Blood 0.0.26 --opt 3, pkg/proto, std.json, Apple M1 Pro)
export const bloodBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 700,
    methodology:
      'Serializes PeerUpdate in pure safe Blood (caps: [], zero std.Unsafe) into a reused Encoder buffer against Blood official pkg/proto and std.json (@derive(std.Json)).',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 93,
        ops: '10,810,810 ops/s',
        sizeBytes: 358,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 109, ops: '9,157,509 ops/s', sizeBytes: 341 },
      { name: 'JSON (std.json)', val: 617, ops: '1,621,008 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1200,
    methodology:
      'Decodes raw wire bytes into a Blood PeerUpdate struct and accumulates every field into a live checksum across OmniBuf, pkg/proto, and std.json.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 77,
        ops: '13,037,809 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 338, ops: '2,955,082 ops/s' },
      { name: 'JSON (std.json)', val: 1102, ops: '907,358 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1200,
    methodology:
      'Reads nested location.city directly out of raw bytes via Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 55,
        ops: '18,050,541 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 339, ops: '2,954,209 ops/s' },
      { name: 'JSON (std.json)', val: 1095, ops: '913,659 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 1900,
    methodology:
      'Checks nested location.city and splices an incremented 64-bit sequence counter via Opaque.splice_u64 vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 48,
        ops: '20,746,887 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 458, ops: '2,184,837 ops/s' },
      { name: 'JSON (std.json)', val: 1745, ops: '573,164 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 5600,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages exercise 4-byte Prefix-Varint container lengths.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 885,
        ops: '1,129,943 ops/s',
        sizeBytes: 39250,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 1172, ops: '852,951 ops/s', sizeBytes: 39227 },
      { name: 'JSON (std.json)', val: 5084, ops: '196,691 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 9000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via single-pass Opaque.splice_submsg_field vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Blood)',
        val: 493,
        ops: '2,028,809 ops/s',
        sizeBytes: 21893,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (pkg/proto)', val: 2818, ops: '354,811 ops/s', sizeBytes: 21923 },
      { name: 'JSON (std.json)', val: 8384, ops: '119,274 ops/s', sizeBytes: 23914 },
    ],
  },
];

// Unity results from omnibuf-unity/testdata/benchmarks.json (.NET 8.0.29, Apple M1 Pro)
export const unityBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 1100,
    methodology:
      'Serializes PeerUpdate with the IL2CPP-safe Roslyn source generator into a fresh byte[] against MessagePack-CSharp, Google.Protobuf, and System.Text.Json.',
    rows: [
      {
        name: 'OmniBuf (Source Generated)',
        val: 178,
        ops: '5,603,885 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 289, ops: '3,454,963 ops/s', sizeBytes: 626 },
      { name: 'Google.Protobuf', val: 572, ops: '1,746,976 ops/s', sizeBytes: 341 },
      { name: 'System.Text.Json', val: 940, ops: '1,063,432 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 2800,
    methodology:
      'Decodes ReadOnlySpan<byte> into a fresh PeerUpdate struct and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Source Generated)',
        val: 372,
        ops: '2,690,262 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 856, ops: '1,167,925 ops/s' },
      { name: 'Google.Protobuf', val: 894, ops: '1,118,330 ops/s' },
      { name: 'System.Text.Json', val: 2523, ops: '396,283 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 2800,
    methodology:
      'Reads a nested city string via generated OmniBufOpaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 77,
        ops: '13,016,269 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (Source Generated)', val: 322, ops: '3,107,778 ops/s', highlight: true },
      { name: 'MessagePack-CSharp', val: 795, ops: '1,257,661 ops/s' },
      { name: 'Google.Protobuf', val: 823, ops: '1,214,385 ops/s' },
      { name: 'System.Text.Json', val: 2457, ops: '407,038 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 3800,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via OmniBufOpaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 237,
        ops: '4,222,151 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (Source Generated)', val: 521, ops: '1,920,101 ops/s', highlight: true },
      { name: 'MessagePack-CSharp', val: 1126, ops: '888,000 ops/s' },
      { name: 'Google.Protobuf', val: 1522, ops: '657,227 ops/s' },
      { name: 'System.Text.Json', val: 3476, ops: '287,684 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 24000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Source Generated)',
        val: 3513,
        ops: '284,689 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'MessagePack-CSharp', val: 3736, ops: '267,632 ops/s', sizeBytes: 39508 },
      { name: 'System.Text.Json', val: 7127, ops: '140,306 ops/s', sizeBytes: 39681 },
      { name: 'Google.Protobuf', val: 21355, ops: '46,827 ops/s', sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 19000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 2219,
        ops: '450,741 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'OmniBuf (Source Generated)', val: 3812, ops: '262,309 ops/s', highlight: true },
      { name: 'MessagePack-CSharp', val: 5815, ops: '171,970 ops/s' },
      { name: 'System.Text.Json', val: 15954, ops: '62,679 ops/s' },
      { name: 'Google.Protobuf', val: 17006, ops: '58,801 ops/s' },
    ],
  },
];

// Godot 4 results from omnibuf-godot/testdata/benchmarks.json (Godot 4.7.2, godobuf 0.7.0, Apple M1 Pro)
export const godotBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 130000,
    methodology:
      'Serializes a Godot Dictionary PeerUpdate payload into a PackedByteArray across the C++20 SIMD GDExtension, Godot var_to_bytes, Godot JSON, pure GDScript OmniBuf, and godobuf 0.7.0.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 1415,
        ops: '706,589 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 5289, ops: '189,069 ops/s', sizeBytes: 1200 },
      { name: 'Godot JSON', val: 15430, ops: '64,808 ops/s', sizeBytes: 803 },
      {
        name: 'OmniBuf (GDScript)',
        val: 27028,
        ops: '36,998 ops/s',
        sizeBytes: 366,
        highlight: true,
      },
      { name: 'Protobuf (godobuf)', val: 117928, ops: '8,480 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 225000,
    methodology:
      'Eagerly decodes a PackedByteArray into a full 11-field Godot Dictionary (with field-for-field checksum parity verified before timing).',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 3180,
        ops: '314,482 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 5642, ops: '177,256 ops/s' },
      { name: 'OmniBuf (GDScript)', val: 15374, ops: '65,047 ops/s', highlight: true },
      { name: 'Godot JSON', val: 15966, ops: '62,632 ops/s' },
      { name: 'Protobuf (godobuf)', val: 207689, ops: '4,815 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 225000,
    methodology:
      'Reads a nested city string straight from a PackedByteArray via Opaque header hopping vs full Variant, JSON, or godobuf decode.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 234,
        ops: '4,280,089 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 6063, ops: '164,946 ops/s' },
      { name: 'OmniBuf (GDScript)', val: 12437, ops: '80,403 ops/s', highlight: true },
      { name: 'Godot JSON', val: 16193, ops: '61,756 ops/s' },
      { name: 'Protobuf (godobuf)', val: 204858, ops: '4,881 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 325000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter in place via OmniBufNative / OmniBufOpaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 414,
        ops: '2,416,626 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 11086, ops: '90,204 ops/s' },
      { name: 'OmniBuf (GDScript)', val: 13041, ops: '76,684 ops/s', highlight: true },
      { name: 'Godot JSON', val: 34207, ops: '29,234 ops/s' },
      { name: 'Protobuf (godobuf)', val: 303405, ops: '3,296 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 300000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 7222,
        ops: '138,473 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Godot var_to_bytes', val: 82393, ops: '12,137 ops/s', sizeBytes: 40076 },
      {
        name: 'OmniBuf (GDScript)',
        val: 116993,
        ops: '8,548 ops/s',
        sizeBytes: 39256,
        highlight: true,
      },
      { name: 'Godot JSON', val: 154499, ops: '6,473 ops/s', sizeBytes: 39681 },
      { name: 'Protobuf (godobuf)', val: 276695, ops: '3,614 ops/s', sizeBytes: 39227 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 1450000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GDExtension Native)',
        val: 4417,
        ops: '226,422 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (GDScript)',
        val: 82200,
        ops: '12,165 ops/s',
        sizeBytes: 21935,
        highlight: true,
      },
      { name: 'Godot var_to_bytes', val: 85937, ops: '11,636 ops/s', sizeBytes: 25640 },
      { name: 'Godot JSON', val: 215349, ops: '4,644 ops/s', sizeBytes: 24064 },
      { name: 'Protobuf (godobuf)', val: 1372349, ops: '729 ops/s', sizeBytes: 21923 },
    ],
  },
];

// Luau results from omnibuf-luau/testdata/benchmarks.json (Luau 0.751 native codegen, protoc-gen-luau v2.1.0, Apple M1 Pro)
export const luauBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 13000,
    methodology:
      'Serializes PeerUpdate into a native Luau buffer under --!native codegen against protoc-gen-luau v2.1.0 and JSON.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1220,
        ops: '819,672 ops/s',
        sizeBytes: 365,
        highlight: true,
        baseline: true,
      },
      { name: 'JSON (Luau)', val: 5934, ops: '168,520 ops/s', sizeBytes: 803 },
      { name: 'Protobuf (protoc-gen-luau)', val: 11413, ops: '87,619 ops/s', sizeBytes: 341 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 21000,
    methodology: 'Decodes a Luau buffer into a fresh PeerUpdate table and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1201,
        ops: '832,639 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 13117, ops: '76,237 ops/s' },
      { name: 'JSON (Luau)', val: 18821, ops: '53,132 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 21000,
    methodology:
      'Reads a nested city string from a Luau buffer via Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 447,
        ops: '2,237,136 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 13004, ops: '76,899 ops/s' },
      { name: 'JSON (Luau)', val: 18838, ops: '53,084 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 28000,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 746,
        ops: '1,340,483 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 24713, ops: '40,465 ops/s' },
      { name: 'JSON (Luau)', val: 25589, ops: '39,079 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 280000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1766,
        ops: '566,251 ops/s',
        sizeBytes: 39255,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 73119, ops: '13,676 ops/s', sizeBytes: 39227 },
      { name: 'JSON (Luau)', val: 266584, ops: '3,751 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 260000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Luau buffer)',
        val: 1690,
        ops: '591,716 ops/s',
        sizeBytes: 21927,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protoc-gen-luau)', val: 132331, ops: '7,557 ops/s', sizeBytes: 21923 },
      { name: 'JSON (Luau)', val: 240208, ops: '4,163 ops/s', sizeBytes: 23914 },
    ],
  },
];

// GameMaker results from omnibuf-gamemaker/testdata/benchmarks.json (Apple Clang 21.0.0 C99, protobuf-c 1.5.2, Apple M1 Pro)
export const gamemakerBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 2200,
    methodology:
      'Serializes PeerUpdate using the ISO C99 native GameMaker extension (libomnibuf_gm) against protobuf-c 1.5.2 and JSON.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 120,
        ops: '8,302,730 ops/s',
        sizeBytes: 358,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 449, ops: '2,227,540 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 2053, ops: '487,158 ops/s', sizeBytes: 821 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 900,
    methodology:
      'Decodes wire bytes into a zero-copy PeerUpdate view backed by a stack arena across OmniBuf, protobuf-c (with a stack ProtobufCAllocator), and JSON, reading all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 77,
        ops: '12,985,729 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 520, ops: '1,923,907 ops/s' },
      { name: 'JSON', val: 761, ops: '1,314,690 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 900,
    methodology:
      'Reads a nested city string straight from a buffer via Opaque header hopping vs full message decode.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 48,
        ops: '20,727,386 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 516, ops: '1,939,010 ops/s' },
      { name: 'JSON', val: 763, ops: '1,311,351 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 3400,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via Opaque vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 70,
        ops: '14,359,727 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 962, ops: '1,039,413 ops/s' },
      { name: 'JSON', val: 3130, ops: '319,488 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 90000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 910,
        ops: '1,099,312 ops/s',
        sizeBytes: 39250,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 3125, ops: '319,969 ops/s', sizeBytes: 39227 },
      { name: 'JSON', val: 82555, ops: '12,113 ops/s', sizeBytes: 39699 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 60000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (GameMaker C99)',
        val: 376,
        ops: '2,658,969 ops/s',
        sizeBytes: 21893,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (protobuf-c)', val: 5392, ops: '185,471 ops/s', sizeBytes: 21923 },
      { name: 'JSON', val: 54617, ops: '18,309 ops/s', sizeBytes: 23932 },
    ],
  },
];

// Unreal Engine 5 results from omnibuf-unreal/testdata/benchmarks.json (Apple Clang 21.0.0 UE5 C++20, libprotobuf 36.2, Apple M1 Pro)
export const unrealBenchmarkCategories: BenchmarkCategory[] = [
  {
    title: 'Full Message Encode Speed',
    unit: 'ns',
    maxVal: 550,
    methodology:
      'Serializes a UE5 PeerUpdate struct (FString, TArray, TMap) into a fresh TArray<uint8> against official libprotobuf 36.2 and JSON.',
    rows: [
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 199,
        ops: '5,024,204 ops/s',
        sizeBytes: 366,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 249, ops: '4,022,630 ops/s', sizeBytes: 341 },
      { name: 'JSON', val: 457, ops: '2,185,847 ops/s', sizeBytes: 803 },
    ],
  },
  {
    title: 'Full Message Decode Speed',
    unit: 'ns',
    maxVal: 1800,
    methodology:
      'Decodes wire bytes into a fresh UE5 PeerUpdate struct (with FString UTF-8 conversion) and reads all 11 fields.',
    rows: [
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 416,
        ops: '2,404,159 ops/s',
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 839, ops: '1,191,968 ops/s' },
      { name: 'JSON', val: 1625, ops: '615,315 ops/s' },
    ],
  },
  {
    title: 'Read a Single Nested Field',
    unit: 'ns',
    maxVal: 1800,
    methodology:
      'Reads a nested city string via zero-copy Opaque header hopping vs full UE5 struct or libprotobuf decode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 56,
        ops: '17,934,880 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 414,
        ops: '2,413,935 ops/s',
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 834, ops: '1,198,941 ops/s' },
      { name: 'JSON', val: 1616, ops: '618,782 ops/s' },
    ],
  },
  {
    title: 'Selective Single-Field Mutation',
    unit: 'ns',
    maxVal: 2400,
    methodology:
      'Checks a nested city string and splices an updated sequence counter via Opaque SaveGame helpers vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 228,
        ops: '4,388,844 ops/s',
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 617,
        ops: '1,620,392 ops/s',
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 1098, ops: '910,789 ops/s' },
      { name: 'JSON', val: 2127, ops: '470,101 ops/s' },
    ],
  },
  {
    title: 'Large Embedded Message Encode',
    unit: 'ns',
    maxVal: 42000,
    methodology:
      'Serializes a 39 KiB packet whose >16 KiB nested sub-messages trigger 2B-to-4B header expansion.',
    rows: [
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 2370,
        ops: '421,882 ops/s',
        sizeBytes: 39256,
        highlight: true,
        baseline: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 2567, ops: '389,586 ops/s', sizeBytes: 39227 },
      { name: 'JSON', val: 39177, ops: '25,525 ops/s', sizeBytes: 39681 },
    ],
  },
  {
    title: 'Embedded Message Growth',
    unit: 'ns',
    maxVal: 34000,
    methodology:
      'Grows a nested string field past 16 KiB ahead of 32 trailing Neighbor entries via Opaque splicing vs full decode and re-encode.',
    rows: [
      {
        name: 'OmniBuf (Opaque)',
        val: 852,
        ops: '1,173,788 ops/s',
        sizeBytes: 21935,
        highlight: true,
        baseline: true,
      },
      {
        name: 'OmniBuf (Unreal C++20 Struct)',
        val: 4427,
        ops: '225,887 ops/s',
        sizeBytes: 21935,
        highlight: true,
      },
      { name: 'Protobuf (libprotobuf)', val: 5814, ops: '171,987 ops/s', sizeBytes: 21923 },
      { name: 'JSON', val: 29959, ops: '33,379 ops/s', sizeBytes: 23914 },
    ],
  },
];

const goSpeedCategories = benchmarkCategories.filter((cat) => cat.unit !== 'B');
const goEncodeCat = benchmarkCategories.find((cat) => cat.title === 'Full Message Encode Speed');
const goDecodeCat = benchmarkCategories.find((cat) => cat.title === 'Full Message Decode Speed');
const esEncodeCat = esBenchmarkCategories.find((cat) => cat.title === 'Full Message Encode Speed');
const esDecodeCat = esBenchmarkCategories.find((cat) => cat.title === 'Full Message Decode Speed');
const rsEncodeCat = rsBenchmarkCategories[0];
const rsDecodeCat = rsBenchmarkCategories[1];
const pyEncodeCat = pyBenchmarkCategories[0];
const pyDecodeCat = pyBenchmarkCategories[1];
const cppEncodeCat = cppBenchmarkCategories[0];
const cppDecodeCat = cppBenchmarkCategories[1];
const javaEncodeCat = javaBenchmarkCategories[0];
const javaDecodeCat = javaBenchmarkCategories[1];
const csEncodeCat = csBenchmarkCategories[0];
const csDecodeCat = csBenchmarkCategories[1];
const swiftEncodeCat = swiftBenchmarkCategories[0];
const swiftDecodeCat = swiftBenchmarkCategories[1];
const dartEncodeCat = dartBenchmarkCategories[0];
const dartDecodeCat = dartBenchmarkCategories[1];
const phpEncodeCat = phpBenchmarkCategories[0];
const phpDecodeCat = phpBenchmarkCategories[1];
const elixirEncodeCat = elixirBenchmarkCategories[0];
const elixirDecodeCat = elixirBenchmarkCategories[1];
const nanoEncodeCat = nanoBenchmarkCategories[0];
const nanoDecodeCat = nanoBenchmarkCategories[1];
const rbEncodeCat = rbBenchmarkCategories[0];
const rbDecodeCat = rbBenchmarkCategories[1];
const zigEncodeCat = zigBenchmarkCategories[0];
const zigDecodeCat = zigBenchmarkCategories[1];
const bloodEncodeCat = bloodBenchmarkCategories[0];
const bloodDecodeCat = bloodBenchmarkCategories[1];
const unityEncodeCat = unityBenchmarkCategories[0];
const unityDecodeCat = unityBenchmarkCategories[1];
const godotEncodeCat = godotBenchmarkCategories[0];
const godotDecodeCat = godotBenchmarkCategories[1];
const luauEncodeCat = luauBenchmarkCategories[0];
const luauDecodeCat = luauBenchmarkCategories[1];
const gamemakerEncodeCat = gamemakerBenchmarkCategories[0];
const gamemakerDecodeCat = gamemakerBenchmarkCategories[1];
const unrealEncodeCat = unrealBenchmarkCategories[0];
const unrealDecodeCat = unrealBenchmarkCategories[1];

const primaryAndCompetitors = (rows: BenchmarkRow[]) =>
  rows.filter((r) => Boolean(r.baseline) || !r.highlight);

export const languageBenchmarks: Record<LanguageKey, LanguageBenchmarkSuite> = {
  go: {
    key: 'go',
    label: 'Go',
    shortLabel: 'Go',
    headingPrefix: 'Go',
    href: '/benchmarks?lang=go',
    ctaLabel: 'See full results',
    competitorsLabel: "Protobuf, vtprotobuf, FlatBuffers, Avro, Cap'n Proto, MsgPack, JSON",
    heroSummaryHtml:
      'In Go, OmniBuf encodes and decodes <strong>around 6x to 11x faster</strong> than official Protobuf and beats static-codegen <code>vtprotobuf</code> across every benchmark, including both zero-copy and safe allocating decode. Plain Go structs with struct tags run <strong>around 4x to 9x faster</strong> than standard JSON at roughly half the wire size. Explore the <a href="/go" class="doc-link">Go runtime</a>.',
    categories: goSpeedCategories,
    butterflyEncodeRows: (goEncodeCat?.rows ?? []).filter(
      (r) => (r.baseline || !r.highlight) && r.name !== 'JSON (encoding/json/v2)',
    ),
    butterflyDecodeRows: (goDecodeCat?.rows ?? []).filter(
      (r) =>
        (r.baseline || !r.highlight) &&
        r.name !== 'JSON (encoding/json/v2)' &&
        r.name !== 'Protobuf (vtprotobuf Safe)',
    ),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Go 1.28rc1',
      'Samples: 5 × 250 ms, CPU=1',
    ],
    environmentParagraphs: [
      'M1 Pro MacBook Pro, Go 1.28rc1 (<code>GOEXPERIMENT=jsonv2</code>; Go 1.28+ uses NEON/AVX2 SIMD for UTF-8 validation), <code>-benchtime=250ms -count=5 -cpu=1</code>. Decode includes both zero-copy reuse (<code>OmniBuf (Generated)</code>, <code>Protobuf (vtprotobuf)</code>, and <code>FlatBuffers</code>; note <code>vtprotobuf</code> skips UTF-8 checks in unsafe mode) and safe fresh-allocation decoding (<code>OmniBuf (Safe Alloc)</code>, <code>Protobuf (vtprotobuf Safe)</code>, and official <code>Protobuf</code>).',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-go/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-go/blob/main/testdata/benchmarks.txt" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.txt</a> and <a href="https://github.com/omnibuf/omnibuf-go/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  es: {
    key: 'es',
    label: 'TypeScript & JS',
    shortLabel: 'TS / JS',
    headingPrefix: 'TypeScript & JS',
    href: '/benchmarks?lang=es',
    ctaLabel: 'See full results',
    competitorsLabel: 'protobufjs, protobuf-es, google-protobuf, MsgPack, JSON',
    heroSummaryHtml:
      'TypeScript and JavaScript apps encode and decode <strong>around 3x to 5x faster</strong> with OmniBuf than with Protobuf-ES, and read individual nested fields <strong>about 12x faster</strong>. Against built-in JSON in Node.js and browsers, OmniBuf runs <strong>around 2x to 3x faster</strong> at less than half the byte size. Explore the <a href="/es" class="doc-link">TypeScript runtime</a>.',
    categories: esBenchmarkCategories,
    butterflyEncodeRows: esEncodeCat?.rows ?? [],
    butterflyDecodeRows: esDecodeCat?.rows ?? [],
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Node.js v26.13.1 (V8)',
      'Command: pnpm run bench',
    ],
    environmentParagraphs: [
      'Measured on an Apple M1 Pro Mac using Node.js v26.13.1. Every decode benchmark reads all 11 fields of the <code>PeerUpdate</code> message, and every mutation benchmark checks <code>location.city</code> before incrementing <code>sequence</code> from the input packet.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-es/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a> in the <code>omnibuf-es</code> repository (<code>pnpm run bench</code>), with recorded output in <a href="https://github.com/omnibuf/omnibuf-es/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  rs: {
    key: 'rs',
    label: 'Rust',
    shortLabel: 'Rust',
    headingPrefix: 'Rust',
    href: '/benchmarks?lang=rs',
    ctaLabel: 'See full results',
    competitorsLabel: 'buffa, prost, rmp-serde, serde_json',
    heroSummaryHtml:
      'OmniBuf&apos;s Rust crate encodes <strong>over 2x faster</strong> than buffa and <strong>over 3x faster</strong> than prost, while decoding <strong>over 5x faster</strong> than buffa and <strong>over 16x faster</strong> than JSON. Zero-copy views borrow nested strings <strong>over 4x faster</strong> and splice single-field updates <strong>over 3x faster</strong>. Explore the <a href="/rs" class="doc-link">Rust runtime</a>.',
    categories: rsBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(rsEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(rsDecodeCat.rows).filter(
      (r) => r.name !== 'buffa (Zero-Copy View)',
    ),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: rustc 1.101.0 (--release)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with <code>rustc 1.101.0</code> in release mode on an Apple M1 Pro Mac. Encode benchmarks write into a fresh <code>Vec&lt;u8&gt;</code>; full decode benchmarks compare both zero-allocation struct reuse (<code>unmarshal_omnibuf</code> / <code>decode_into</code> vs <code>buffa</code> <code>clear</code> + <code>merge_from_slice</code> and <code>prost</code> <code>clear</code> + <code>merge</code>) and fresh zero-copy borrowed views (<code>PeerUpdateBorrowed</code> vs <code>buffa::PeerUpdateView</code>), reading all 11 fields through <code>black_box</code>.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-rs/tree/main/crates/omnibuf-bench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">crates/omnibuf-bench/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-rs/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  py: {
    key: 'py',
    label: 'Python',
    shortLabel: 'Python',
    headingPrefix: 'Python',
    href: '/benchmarks?lang=py',
    ctaLabel: 'See full results',
    competitorsLabel: 'protobuf-py (Rust), upb (C), msgspec (C), msgpack (C), json (C)',
    heroSummaryHtml:
      'Python&apos;s compiled Rust extension outpaces Google&apos;s C Protobuf backend, msgspec, and stdlib JSON on both encode and decode. Full message decoding finishes <strong>over 2x faster</strong> than Google Protobuf, and lazy views read nested fields <strong>over 2x faster</strong>. Explore the <a href="/py" class="doc-link">Python runtime</a>.',
    categories: pyBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(pyEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(pyDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Python 3.14.5 + rustc 1.101.0',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured on CPython 3.14.5 on an Apple M1 Pro Mac. Every serializer in this chart runs compiled native code: <code>omnibuf</code> (Rust), <code>protobuf-py</code> (Rust), Google <code>upb</code> (C), <code>msgspec</code> (C), <code>msgpack</code> (C), and stdlib <code>json</code> (C). Full decode reads all 11 fields in Python so lazy C-arena wrappers materialize the exact same Python strings and sub-messages as eager dataclasses.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-py/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-py/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  cpp: {
    key: 'cpp',
    label: 'C++',
    shortLabel: 'C++',
    headingPrefix: 'C++',
    href: '/benchmarks?lang=cpp',
    ctaLabel: 'See full results',
    competitorsLabel: 'libprotobuf, JSON',
    heroSummaryHtml:
      'The header-only C++20 library encodes <strong>over 3x faster</strong> and decodes <strong>4x faster</strong> than official <code>libprotobuf</code>, and decodes <strong>over 10x faster</strong> than JSON. Zero-copy views read nested string slices <strong>over 7x faster</strong> than <code>libprotobuf</code> and splice growing embedded messages <strong>over 5x faster</strong>. Explore the <a href="/cpp" class="doc-link">C++ runtime</a>.',
    categories: cppBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(cppEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(cppDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang 21.0.0 (-O3, C++20)',
      'Peer: libprotobuf 36.2 & JSON',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Apple Clang 21.0.0 (<code>-O3 -DNDEBUG -std=c++20</code>) on an Apple M1 Pro Mac. Zero-dependency <code>omnibuf-cpp</code> headers (with NEON/SSE2 UTF-8 validation and copy fusion, zero-copy <code>PeerUpdateBorrowed</code> decoding, and single-pass <code>Opaque</code> sub-message splicing) are benchmarked against official <code>libprotobuf</code> 36.2 (<code>google::protobuf::Message</code>) and JSON using symmetrical struct and buffer reuse on the exact same <code>PeerUpdate</code> workload, UTF-8 rules, and full 11-field decode check.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-cpp/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-cpp/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  java: {
    key: 'java',
    label: 'Java',
    shortLabel: 'Java',
    headingPrefix: 'Java',
    href: '/benchmarks?lang=java',
    ctaLabel: 'See full results',
    competitorsLabel: 'protobuf-java, FlatBuffers, Jackson JSON, Jackson MsgPack',
    heroSummaryHtml:
      'Java services decode <strong>over 3x faster</strong> with OmniBuf than with <code>protobuf-java</code> and <strong>over 2x faster</strong> than FlatBuffers, while running <strong>over 7x faster</strong> than Jackson JSON. Generated views read nested fields <strong>over 6x faster</strong> than Protobuf and splice single-field updates <strong>over 4x faster</strong>. Explore the <a href="/java" class="doc-link">Java runtime</a>.',
    categories: javaBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(javaEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(javaDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: OpenJDK 25.0.5 (Temurin C2)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured on Eclipse Temurin OpenJDK 25.0.5 after C2 JIT warmup on an Apple M1 Pro Mac against <code>protobuf-java 4.37.1</code>, <code>flatbuffers-java</code>, and Jackson. Full byte-for-byte 11-field checksum parity is verified before timing, and every timed decode touches all 11 fields into a volatile digest so lazy string fields materialize. Immutable <code>protobuf-java</code> instances cache <code>memoizedSerializedSize</code> after the first pass on repeated encodes.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-java/tree/main/src/test/java/com/omnibuf/bench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">src/test/java/com/omnibuf/bench/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-java/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  cs: {
    key: 'cs',
    label: 'C# / .NET',
    shortLabel: 'C#',
    headingPrefix: 'C# & .NET',
    href: '/benchmarks?lang=cs',
    ctaLabel: 'See full results',
    competitorsLabel: 'Google.Protobuf, MessagePack-CSharp, System.Text.Json',
    heroSummaryHtml:
      'On .NET, OmniBuf encodes <strong>over 3x faster</strong> and decodes <strong>over 2x faster</strong> than Google Protobuf, and decodes <strong>over 8x faster</strong> than System.Text.Json. Span-based views read nested fields <strong>over 6x faster</strong> than Protobuf and splice single-field updates <strong>over 4x faster</strong>. Explore the <a href="/cs" class="doc-link">C# runtime</a>.',
    categories: csBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(csEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(csDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: .NET 8.0.29 (RyuJIT Tier-1 PGO)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured on .NET 8.0.29 (Release build with Dynamic PGO warmup) on an Apple M1 Pro Mac. Every benchmark allocates a fresh <code>byte[]</code> on encode and reads all 11 fields on decode, tracking per-operation heap bytes with <code>GC.GetAllocatedBytesForCurrentThread</code>.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-cs/tree/main/src/OmniBuf.Benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">src/OmniBuf.Benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-cs/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  swift: {
    key: 'swift',
    label: 'Swift',
    shortLabel: 'Swift',
    headingPrefix: 'Swift',
    href: '/benchmarks?lang=swift',
    ctaLabel: 'See full results',
    competitorsLabel: 'SwiftProtobuf, Foundation JSON',
    heroSummaryHtml:
      'On Swift 6, OmniBuf encodes <strong>nearly 4x faster</strong> and decodes <strong>over 2x faster</strong> than SwiftProtobuf. Lazy views read nested strings <strong>around 15x faster</strong> than SwiftProtobuf and splice single-field updates <strong>about 7x faster</strong>. Explore the <a href="/swift" class="doc-link">Swift runtime</a>.',
    categories: swiftBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(swiftEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(swiftDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Swift 6.3.2 (-c release)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Swift 6.3.2 in release mode on an Apple M1 Pro Mac. Every decode benchmark reads all 11 fields of <code>PeerUpdate</code> into a checksum so lazy and eager decoders do the same work.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-swift/tree/main/Sources/OmniBufBench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">Sources/OmniBufBench/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-swift/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  dart: {
    key: 'dart',
    label: 'Dart',
    shortLabel: 'Dart',
    headingPrefix: 'Dart',
    href: '/benchmarks?lang=dart',
    ctaLabel: 'See full results',
    competitorsLabel: 'package:protobuf, dart:convert (JSON)',
    heroSummaryHtml:
      'Compiled Dart 3 AOT binaries encode <strong>over 5x faster</strong> and decode <strong>nearly 3x faster</strong> with OmniBuf than with <code>package:protobuf</code>. Lazy views read nested fields <strong>over 7x faster</strong> and splice single-field mutations <strong>over 4x faster</strong>. Explore the <a href="/dart" class="doc-link">Dart runtime</a>.',
    categories: dartBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(dartEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(dartDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Dart 3.14.1 (AOT native)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled as a native Dart 3.14.1 AOT executable on an Apple M1 Pro Mac. Every decode benchmark reads all 11 fields of <code>PeerUpdate</code> into a checksum so nothing gets optimized away.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-dart/tree/main/benchmark" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmark/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-dart/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  php: {
    key: 'php',
    label: 'PHP',
    shortLabel: 'PHP',
    headingPrefix: 'PHP',
    href: '/benchmarks?lang=php',
    ctaLabel: 'See full results',
    competitorsLabel: 'google/protobuf (C ext & pure PHP), JSON (C stdlib)',
    heroSummaryHtml:
      'With the optional pure-Rust <code>ext-omnibuf</code> extension loaded, PHP beats PECL <code>ext-protobuf</code> (C) and C stdlib JSON across all six benchmarks: encoding <strong>over 4x faster</strong> than JSON, decoding <strong>over 2x faster</strong> than <code>ext-protobuf</code>, and reading nested fields <strong>over 9x faster</strong> than JSON. Without any extension installed, pure-PHP OmniBuf encodes <strong>over 19x faster</strong> than pure-PHP Protobuf. Explore the <a href="/php" class="doc-link">PHP runtime</a>.',
    categories: phpBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(phpEncodeCat.rows).filter(
      (r) => r.name !== 'google/protobuf (pure PHP)',
    ),
    butterflyDecodeRows: primaryAndCompetitors(phpDecodeCat.rows).filter(
      (r) => r.name !== 'google/protobuf (pure PHP)',
    ),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: PHP 8.6.0 (ext-omnibuf Rust, ext-protobuf 5.36.2 C, pure PHP)',
      'Command: PROTOBUF_EXT=protobuf.so php -d extension=ext/modules/omnibuf.so benchmarks/bench.php',
    ],
    environmentParagraphs: [
      'Measured on PHP 8.6.0 on an Apple M1 Pro Mac through the public PHP APIs (<code>marshalOmnibuf</code>, <code>OmniBuf::marshal</code>, and <code>OpaquePeerUpdate</code>) with the optional 100% Rust <code>ext-omnibuf</code> extension (<code>ext-php-rs</code>) alongside PECL <code>google/protobuf</code> 5.36.2 (C ext, UPB), pure-PHP <code>omnibuf/omnibuf</code>, pure-PHP <code>google/protobuf</code>, and C stdlib <code>json_encode</code> / <code>json_decode</code>.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-php/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-php/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  elixir: {
    key: 'elixir',
    label: 'Elixir',
    shortLabel: 'Elixir',
    headingPrefix: 'Elixir',
    href: '/benchmarks?lang=elixir',
    ctaLabel: 'See full results',
    competitorsLabel: 'elixir-protobuf, OTP :json (stdlib), Jason (JSON)',
    heroSummaryHtml:
      'On the BEAM, OmniBuf with its optional Rust NIF encodes <strong>over 6x faster</strong> than <code>elixir-protobuf</code> and <strong>over 3x faster</strong> than OTP 27 <code>:json</code>. Lazy views read nested strings <strong>over 10x faster</strong> and splice single-field updates <strong>over 9x faster</strong>. Explore the <a href="/elixir" class="doc-link">Elixir runtime</a>.',
    categories: elixirBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(elixirEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(elixirDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Elixir 1.18.6 / Erlang OTP 27 (+ Rust NIF)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured on Elixir 1.18.6 running on Erlang/OTP 27 on an Apple M1 Pro Mac against <code>elixir-protobuf</code>, OTP 27&apos;s built-in <code>:json</code> module, and <code>Jason</code>. Both the optional Rustler NIF backed by <code>omnibuf-rs</code> and the pure-Elixir iodata / binary pattern-matching backend pass all 1109 conformance tests.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-elixir/tree/main/bench" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">bench/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-elixir/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  nano: {
    key: 'nano',
    label: 'C (Nano)',
    shortLabel: 'C99',
    headingPrefix: 'C99 Nano',
    href: '/benchmarks?lang=nano',
    ctaLabel: 'See full results',
    competitorsLabel: 'nanopb 0.4.9.1 (C99)',
    heroSummaryHtml:
      'Built for microcontrollers with zero dynamic allocation, OmniBuf Nano encodes <strong>82% faster</strong> and decodes <strong>23% faster</strong> than <code>nanopb</code> with 0 bytes of static RAM (<code>.data</code>/<code>.bss</code>). Explore <a href="/nano" class="doc-link">C (Nano)</a>.',
    categories: nanoBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(nanoEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(nanoDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang (-O3 -DNDEBUG -std=c99)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Apple Clang at <code>-O3 -DNDEBUG -std=c99</code> on an Apple M1 Pro Mac. Both <code>omnibuf-nano</code> and <code>nanopb 0.4.9.1</code> use identical static <code>PeerUpdate</code> struct bounds (976 bytes) generated from the same <code>.proto</code> and <code>.options</code> files.',
      'At <code>-Os</code>, the <code>omnibuf-nano</code> C99 runtime compiles to 12,461 bytes of <code>__TEXT</code> (0 bytes <code>.data</code>/<code>.bss</code>), compared to 11,165 bytes for <code>nanopb</code>. Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-nano/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-nano/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  rb: {
    key: 'rb',
    label: 'Ruby',
    shortLabel: 'Ruby',
    headingPrefix: 'Ruby',
    href: '/benchmarks?lang=rb',
    ctaLabel: 'See full results',
    competitorsLabel: 'google-protobuf (C ext), JSON (stdlib), Pure Ruby',
    heroSummaryHtml:
      'With its prebuilt Rust native extension, Ruby decodes <strong>over 3x faster</strong> than <code>google-protobuf</code> (C ext) and beats stdlib JSON on both encode and decode. Opaque views read nested fields <strong>over 3x faster</strong> than Protobuf and splice updates <strong>over 2x faster</strong>. Explore the <a href="/rb" class="doc-link">Ruby runtime</a>.',
    categories: rbBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(rbEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(rbDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Ruby 3.4.4 (+ Rust native ext)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured on Ruby 3.4.4 on an Apple M1 Pro Mac comparing the prebuilt Rust SIMD extension (<code>omnibuf_native</code>), pure-Ruby OmniBuf, <code>google-protobuf</code> (C ext), and stdlib <code>JSON</code> across all six <code>PeerUpdate</code> workloads.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-rb/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-rb/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  zig: {
    key: 'zig',
    label: 'Zig',
    shortLabel: 'Zig',
    headingPrefix: 'Zig',
    href: '/benchmarks?lang=zig',
    ctaLabel: 'See full results',
    competitorsLabel: 'zig-protobuf v7.0.0, JSON (std.json)',
    heroSummaryHtml:
      'In Zig ReleaseFast, comptime OmniBuf codecs encode <strong>over 4x faster</strong> and decode <strong>nearly 6x faster</strong> than <code>zig-protobuf</code>, while decoding <strong>over 36x faster</strong> than <code>std.json</code>. Zero-copy views read nested strings <strong>over 9x faster</strong> and splice updates <strong>over 9x faster</strong>. Explore the <a href="/zig" class="doc-link">Zig runtime</a>.',
    categories: zigBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(zigEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(zigDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Zig 0.17.1 (ReleaseFast)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Zig 0.17.1 in <code>ReleaseFast</code> mode on an Apple M1 Pro Mac using zero-dependency comptime struct codecs and portable <code>@Vector</code> SIMD kernels against <code>Arwalk/zig-protobuf</code> v7.0.0 and <code>std.json</code>.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-zig/blob/main/benchmarks/src/bench_main.zig" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/src/bench_main.zig</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-zig/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  blood: {
    key: 'blood',
    label: 'Blood',
    shortLabel: 'Blood',
    headingPrefix: 'Blood',
    href: '/benchmarks?lang=blood',
    ctaLabel: 'See full results',
    competitorsLabel: 'pkg/proto, std.json',
    heroSummaryHtml:
      'Pure safe Blood (<code>caps: []</code>, zero <code>std.Unsafe</code>) decodes <strong>over 4x faster</strong> than official <code>pkg/proto</code> and <strong>over 14x faster</strong> than <code>std.json</code>, while encoding faster on both small and 39 KiB nested payloads. Zero-decode Opaque views read nested strings <strong>over 6x faster</strong> and splice updates <strong>nearly 10x faster</strong>. Explore the <a href="/blood" class="doc-link">Blood runtime</a>.',
    categories: bloodBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(bloodEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(bloodDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Blood 0.0.26 (--opt 3)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Blood 0.0.26 (<code>--opt 3</code>) on an Apple M1 Pro Mac with zero FFI and zero capabilities (<code>caps: []</code>), comparing <code>omnibuf</code> against Blood&apos;s official first-party <code>pkg/proto</code> and <code>std.json</code> (<code>@derive(std.Json)</code>).',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-blood/blob/main/benchmarks/main.blood" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/main.blood</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-blood/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  unity: {
    key: 'unity',
    label: 'Unity',
    shortLabel: 'Unity',
    headingPrefix: 'Unity',
    href: '/benchmarks?lang=unity',
    ctaLabel: 'See full results',
    competitorsLabel: 'MessagePack-CSharp, Google.Protobuf, System.Text.Json',
    heroSummaryHtml:
      'The IL2CPP-safe Roslyn source generator for Unity encodes <strong>over 3x faster</strong> and decodes <strong>over 2x faster</strong> than <code>Google.Protobuf</code>, while beating MessagePack-CSharp across all six workloads. Opaque views read nested fields <strong>over 10x faster</strong> than Protobuf and splice updates <strong>over 6x faster</strong>. Explore the <a href="/unity" class="doc-link">Unity runtime</a>.',
    categories: unityBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(unityEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(unityDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: .NET 8.0.29 (netstandard2.1 core + Roslyn SG)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured on .NET 8.0.29 on an Apple M1 Pro Mac exercising the exact IL2CPP-safe <code>netstandard2.1</code> core library and compile-time Roslyn source generator shipped in <code>com.omnibuf.unity</code> alongside <code>MessagePack-CSharp</code>, <code>Google.Protobuf</code>, and <code>System.Text.Json</code>.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-unity/tree/main/src/OmniBuf.Unity.Benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">src/OmniBuf.Unity.Benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-unity/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  godot: {
    key: 'godot',
    label: 'Godot',
    shortLabel: 'Godot',
    headingPrefix: 'Godot 4',
    href: '/benchmarks?lang=godot',
    ctaLabel: 'See full results',
    competitorsLabel: 'Godot var_to_bytes, Godot JSON, godobuf 0.7.0',
    heroSummaryHtml:
      'In Godot 4, the C++20 SIMD GDExtension encodes <strong>nearly 4x faster</strong> and decodes <strong>nearly 2x faster</strong> than <code>var_to_bytes</code> at under a third of the wire size, and decodes <strong>over 65x faster</strong> than <code>godobuf</code> and <strong>around 5x faster</strong> than Godot JSON. Native Opaque views read nested fields and splice updates <strong>around 26x faster</strong> than <code>var_to_bytes</code>. Explore the <a href="/godot" class="doc-link">Godot 4 runtime</a>.',
    categories: godotBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(godotEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(godotDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Godot 4.7.2 (GDExtension C++20 SIMD + GDScript)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured headless inside Godot 4.7.2 on an Apple M1 Pro Mac comparing the C++20 SIMD <code>OmniBufNative</code> GDExtension, pure GDScript OmniBuf, Godot&apos;s built-in <code>var_to_bytes</code> (1,200 B on the wire vs 366 B for OmniBuf), Godot <code>JSON</code>, and upstream <code>godobuf</code> 0.7.0.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-godot/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-godot/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  luau: {
    key: 'luau',
    label: 'Luau / Lua',
    shortLabel: 'Luau',
    headingPrefix: 'Luau & Lua',
    href: '/benchmarks?lang=luau',
    ctaLabel: 'See full results',
    competitorsLabel: 'protoc-gen-luau v2.1.0, JSON (Luau)',
    heroSummaryHtml:
      'Under Luau native codegen, OmniBuf buffer codecs encode <strong>over 9x faster</strong> and decode <strong>over 10x faster</strong> than <code>protoc-gen-luau</code>, while decoding <strong>over 15x faster</strong> than JSON. Lazy Opaque views read nested fields <strong>nearly 30x faster</strong> and splice updates <strong>over 33x faster</strong>. Explore the <a href="/luau" class="doc-link">Luau / Lua runtime</a>.',
    categories: luauBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(luauEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(luauDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Runtime: Luau 0.751 (--!native codegen)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Measured under Luau 0.751 with native codegen enabled on an Apple M1 Pro Mac using native Luau <code>buffer</code> operations against <code>Kampfkarren/protoc-gen-luau</code> v2.1.0 and pure-Luau JSON.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-luau/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-luau/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  gamemaker: {
    key: 'gamemaker',
    label: 'GameMaker',
    shortLabel: 'GameMaker',
    headingPrefix: 'GameMaker',
    href: '/benchmarks?lang=gamemaker',
    ctaLabel: 'See full results',
    competitorsLabel: 'protobuf-c 1.5.2, JSON',
    heroSummaryHtml:
      'GameMaker&apos;s ISO C99 native extension encodes <strong>nearly 4x faster</strong> and decodes <strong>over 6x faster</strong> than <code>protobuf-c</code>, while decoding <strong>nearly 10x faster</strong> than JSON. Opaque header hopping reads nested strings <strong>over 10x faster</strong> than <code>protobuf-c</code> and splices updates <strong>over 13x faster</strong>. Explore the <a href="/gamemaker" class="doc-link">GameMaker runtime</a>.',
    categories: gamemakerBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(gamemakerEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(gamemakerDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang 21.0.0 (ISO C99 Native Extension)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Apple Clang 21.0.0 (<code>-O3 -std=c99</code>) on an Apple M1 Pro Mac benchmarking the <code>libomnibuf_gm</code> native extension shipped inside <code>omnibuf-gamemaker.yymps</code> against upstream <code>protobuf-c</code> 1.5.2 (using a symmetrical stack <code>ProtobufCAllocator</code>) and JSON.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-gamemaker/tree/main/native/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">native/benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-gamemaker/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
  unreal: {
    key: 'unreal',
    label: 'Unreal Engine',
    shortLabel: 'Unreal',
    headingPrefix: 'Unreal Engine 5',
    href: '/benchmarks?lang=unreal',
    ctaLabel: 'See full results',
    competitorsLabel: 'libprotobuf 36.2, JSON',
    heroSummaryHtml:
      'In Unreal Engine 5, OmniBuf C++20 struct adapters decode <strong>over 2x faster</strong> than official <code>libprotobuf</code> and <strong>nearly 4x faster</strong> than JSON, while encoding faster on both small and 39 KiB nested packets. Opaque SaveGame views read nested strings <strong>nearly 15x faster</strong> and splice updates <strong>nearly 5x faster</strong>. Explore the <a href="/unreal" class="doc-link">Unreal Engine runtime</a>.',
    categories: unrealBenchmarkCategories,
    butterflyEncodeRows: primaryAndCompetitors(unrealEncodeCat.rows),
    butterflyDecodeRows: primaryAndCompetitors(unrealDecodeCat.rows),
    hardwareLines: [
      'CPU: Apple M1 Pro (darwin/arm64)',
      'Compiler: Apple Clang 21.0.0 (UE5 C++20, libprotobuf 36.2)',
      'Command: just bench',
    ],
    environmentParagraphs: [
      'Compiled with Apple Clang 21.0.0 (<code>-O3 -std=c++20</code>) on an Apple M1 Pro Mac exercising the <code>OmniBufUnrealAdapters.h</code> <code>FString</code>, <code>TArray</code>, and <code>TMap</code> adapters and Opaque SaveGame splicer against official <code>libprotobuf</code> 36.2 and JSON.',
      'Benchmark source lives in <a href="https://github.com/omnibuf/omnibuf-unreal/tree/main/benchmarks" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">benchmarks/</a>, with recorded output in <a href="https://github.com/omnibuf/omnibuf-unreal/blob/main/testdata/benchmarks.json" target="_blank" rel="noopener noreferrer" class="doc-link font-mono">testdata/benchmarks.json</a>.',
    ],
  },
};

export const languageBenchmarkList: LanguageBenchmarkSuite[] = [
  languageBenchmarks.go,
  languageBenchmarks.es,
  languageBenchmarks.rs,
  languageBenchmarks.py,
  languageBenchmarks.cpp,
  languageBenchmarks.nano,
  languageBenchmarks.java,
  languageBenchmarks.cs,
  languageBenchmarks.swift,
  languageBenchmarks.dart,
  languageBenchmarks.php,
  languageBenchmarks.elixir,
  languageBenchmarks.rb,
  languageBenchmarks.zig,
  languageBenchmarks.blood,
  languageBenchmarks.unity,
  languageBenchmarks.godot,
  languageBenchmarks.luau,
  languageBenchmarks.gamemaker,
  languageBenchmarks.unreal,
];
