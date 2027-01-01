import type { APIRoute } from 'astro';
import {
  benchmarksNavPage,
  cliNavPage,
  databaseRuntimes,
  gameEngineRuntimes,
  languageRuntimes,
  languagesNavPage,
  specNavPage,
  toolingPages,
} from '../data/languages';

const ORIGIN = 'https://omnibuf.com';

export const GET: APIRoute = () => {
  const lines: string[] = [
    '# OmniBuf',
    '',
    '> OmniBuf v1 is a fast, self-describing binary wire format for numbered fields. Every tag carries an explicit 4-bit wire type, every container carries a byte length prefix for single-pass encoding and O(1) field skipping, and optional Field #0 metadata embeds field names on the wire.',
    '',
    'OmniBuf shares `.proto` schemas (proto3 and Protobuf Editions 2023, 2024, and 2026) and supports native annotated types across 16 programming languages and 5 game engines, while using its own wire encoding (not wire-compatible with Protobuf).',
    '',
    '## Agent Skill & Compact References',
    '',
    `- [OmniBuf Agent Skill (SKILL.md)](${ORIGIN}/skills/omnibuf/SKILL.md): Portable Agent Skill covering OmniBuf mental model, CLI inspection, Opaque wire splicing, Field #0, and common pitfalls.`,
    `- [Wire Format v1 Cheat Sheet](${ORIGIN}/skills/omnibuf/references/wire-v1.md): Condensed byte-level reference for Prefix-Varints, all 16 wire types, containers, Field #0, validation rules, and Protobuf Editions.`,
    `- [Runtimes, Codegen & Tooling Reference](${ORIGIN}/skills/omnibuf/references/runtimes.md): Exact install commands, buf.gen.yaml plugins, and core API entrypoints across all 21 runtimes and inspection tools.`,
    '',
    '## Core Documentation',
    '',
    `- [Overview](${ORIGIN}/): High-level summary of OmniBuf capabilities and design.`,
    `- [How It Works](${ORIGIN}/how-it-works): Visual walkthrough of Prefix-Varints, 4-bit wire types, optimistic size framing, and Field #0 naming metadata.`,
    `- [Format Comparisons](${ORIGIN}/compare): Feature, wire size, and runtime speed tradeoffs against Protobuf, FlatBuffers, Cap'n Proto, Apache Avro, Apache Parquet, MessagePack, and JSON.`,
    `- [Wire Format Specification v1](${ORIGIN}${specNavPage.href}): Normative v1 wire specification covering message layout, Prefix-Varints, ZigZag, tags, wire types 0..15, wire splicing, Field #0, rejection rules, conformance protocol, and Editions support.`,
    `- [Benchmarks](${ORIGIN}${benchmarksNavPage.href}): Cross-language encode, decode, partial-read, and wire-splicing benchmarks across all 21 runtimes.`,
    `- [Languages & Runtimes](${ORIGIN}${languagesNavPage.href}): Directory of all 16 language runtimes, 5 game engine runtimes, and the ecosystem dependency tree.`,
    '',
    '## Core Language Runtimes',
    '',
    ...languageRuntimes.map(
      (lang) => `- [${lang.label}](${ORIGIN}${lang.href}): ${lang.summary} (${lang.packageLabel})`,
    ),
    '',
    '## Game Engine Runtimes',
    '',
    ...gameEngineRuntimes.map(
      (engine) =>
        `- [${engine.label}](${ORIGIN}${engine.href}): ${engine.summary} (${engine.packageLabel})`,
    ),
    '',
    '## Database Runtimes',
    '',
    ...databaseRuntimes.map(
      (db) => `- [${db.label}](${ORIGIN}${db.href}): ${db.summary} (${db.packageLabel})`,
    ),
    '',
    '## Inspection & Tooling',
    '',
    `- [Tooling Overview](${ORIGIN}${cliNavPage.href}): CLI, editor plugins, SQL database extensions, browser DevTools, and network dissectors for .obuf files and live traffic.`,
    ...toolingPages.map((tool) => `- [${tool.label}](${ORIGIN}${tool.href}): ${tool.desc}.`),
    '',
    '## Optional',
    '',
    '- [GitHub Organization](https://github.com/omnibuf): All runtime, codegen, CLI, and tooling repositories (Apache-2.0).',
    '- [Conformance Protocol & Runner](https://github.com/omnibuf/omnibuf-go/blob/main/CONFORMANCE.md): Cross-language conformance harness and client protocol.',
    `- [CLI Install Script](${ORIGIN}/install.sh): POSIX shell installer for the standalone omnibuf CLI.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
