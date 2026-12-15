# sql-dao-generator

Generate data-access-objects from your domain-objects.

Generates sql-schema, sql-control, type definitions, query functions, tests, and bundles it all up into daos with a single command!

[![oclif](https://img.shields.io/badge/cli-oclif-brightgreen.svg)](https://oclif.io)
[![Version](https://img.shields.io/npm/v/sql-dao-generator.svg)](https://npmjs.org/package/sql-dao-generator)
[![Codecov](https://codecov.io/gh/ehmpathy/sql-dao-generator/branch/main/graph/badge.svg)](https://codecov.io/gh/ehmpathy/sql-dao-generator)
[![Downloads/week](https://img.shields.io/npm/dw/sql-dao-generator.svg)](https://npmjs.org/package/sql-dao-generator)
[![License](https://img.shields.io/npm/l/sql-dao-generator.svg)](https://github.com/ehmpathy/sql-dao-generator/blob/main/package.json)

# Table of Contents
<!-- toc -->
- [Goals](#goals)
- [Installation](#installation)
- [Usage](#usage)
- [Commands](#commands)
  - [`sql-dao-generator generate`](#sql-dao-generator-generate)
  - [`sql-dao-generator help [COMMAND]`](#sql-dao-generator-help-command)
- [Contribution](#contribution)
<!-- tocstop -->

# Goals

The goal of `sql-dao-generator` is to use the `domain-objects` you've already defined in order to speed up development and eliminate errors. This is done by composing several libraries that already do the individual steps and bundling them up into a fully functional `data-access-object`.

This includes:
- generating sql schema resources with [`sql-schema-generator`](https://github.com/uladkasach/sql-schema-generator)
- generating sql control config for use with [`sql-schema-control`](https://github.com/uladkasach/sql-schema-control)
- generating standard queries for each domain object (e.g., `upsert`, `findById`, `findByUuid`, `findByUnique`, `findByRef`) and leaving an easily extensible pattern
- generating typescript type definitions for each sql resource and query with [`sql-code-generator`](https://github.com/uladkasach/sql-code-generator)

Powered by:
- extracting the domain information you've already encoded in your [domain-objects](https://github.com/uladkasach/domain-objects) using [domain-objects-metadata](https://github.com/uladkasach/domain-objects-metadata).

This enables:
- creating a fully functional data-access-object, using best practices, simply by defining your [`domain-objects`](https://github.com/uladkasach/domain-objects)
- easily extending your generated data-access-objects, because you control the code completely
- instantly leveraging the best practices and safety features implemented in the libraries that this library composes

Like an ORM, but without any magic or limitations - the code is in your hands and ready to mod as needed.

# Installation

## 1. Save the package as a dev dependency
  ```sh
  npm install --save-dev sql-dao-generator
  ```

## 2. Define a config yml

This file will define which `domain-objects` you want to generate `data-access-objects` for - as well as where we can find the config for the libraries this one composes.

For example:
```yml
# codegen.sql.dao.yml

language: postgres
dialect: 10.7
for:
  objects:
    search:
      - 'src/domain.objects/*.ts'
    exclude:
      - 'TrainLocatedEvent' # we track this one in dynamodb, so no sql dao needed
generates:
  daos:
    to: src/access/daos
    using:
      log: src/util/log#log
      DatabaseConnection: src/util/database/getDbConnection#DatabaseConnection
      domainObjects: src/domain.objects # optional: the barrel the daos import domain objects from, with no .ts and no #export; detected from src/domain, then src/domain.objects, when absent
  schema:
    config: codegen.sql.schema.yml
  control:
    config: provision/schema/control.yml
  code:
    config: codegen.sql.types.yml

```

The generator names the barrel it picked as the first line under the 🔨 data-access-objects header of `generate`, as `[DETECTED]` or `[CONFIGURED]`. It checks that the barrel reaches every domain object the daos import, and refuses with the fix named when one is absent, before it writes any file. The check is a static read, so two cases pass it that `tsc` would catch: a barrel that re-exports by a path alias reads as unverified (the generator warns and proceeds), and a barrel that imports a domain object without a re-export of it reads as verified. Run `tsc` on the daos to confirm them.

## 3. Test it out!
```
  $ npx sql-dao-generator version
  $ npx sql-dao-generator generate
```

# Examples

### a simple literal's dao

**Input:** Say you have the following domain object

```ts
export interface Geocode {
  id?: number;
  latitude: number;
  longitude: number;
}
export class Geocode extends DomainLiteral<Geocode> implements Geocode {}
```

**Output:** Running this sql-dao-generator on this domain object will:

1. generate the `sql-schema-generator` sql-schema-definition-object
    ```ts
    import { prop, Literal } from 'sql-schema-generator';

    export const geocode = new Literal({
      name: 'geocode',
      properties: {
        latitude: prop.NUMERIC(),
        longitude: prop.NUMERIC(),
      }
    })
    ```

2. run `sql-schema-generator` on the generated sql-schema-definition-object to generate the sql-schema-resources

3. generate the `sql-schema-control` control file, `domain-objects.ts`, to control the generated sql-schema-resources
    ```yml
    # geocode
    - type: resource
      path: ./tables/geocode.sql
    - type: resource
      path: ./functions/upsert_geocode.sql
    ```

4. generate the dao files
    1. `geocodeDao/index.ts`
        ```ts
        import { castFromDatabaseObject } from './castFromDatabaseObject';
        import { findById } from './findById';
        import { findByUnique } from './findByUnique'
        import { upsert } from './upsert';

        export const geocodeDao = {
          castFromDatabaseObject,
          findById,
          findByUnique,
          upsert,
        }
        ```
        note: for `DomainEntity` objects with a `uuid`, `findByUuid` and `findByRef` are also generated
    2. `geocodeDao/findById.query.ts`
        ```ts
        export const sql = `
        -- query_name = find_geocode_by_id
        select
          g.id,
          g.latitude,
          g.longitude
        from geocode g
        where g.id = :id
        `.trim();

        export const findById = async ({
          dbConnection,
          id,
        }: {
          dbConnection: DatabaseConnection;
          id: number;
        }) => {
          const results = await sqlQueryFindGeocodeById({
            dbExecute: dbConnection.query,
            logDebug: log.debug,
            input: { id },
          });
          if (results.length > 1) throw new Error('should only be one');
          if (!results.length) return null;
          return castFromDatabaseObject({ dbObject: results[0] });
        };
        ```
    3. `geocodeDao/findByUnique.query.ts`
       ```ts
        export const sql = `
        -- query_name = find_geocode_by_unique
        select
          g.id,
          g.latitude,
          g.longitude
        from geocode g
        where 1=1
          and g.latitude = :latitude
          and g.longitude = :longitude
        `.trim();

        export const findByUnique = async ({
          dbConnection,
          latitude,
          longitude,
        }: {
          dbConnection: DatabaseConnection;
          latitude: string;
          longitude: string;
        }) => {
          const results = await sqlQueryFindGeocodeByUnique({
            dbExecute: dbConnection.query,
            logDebug: log.debug,
            input: { latitude, longitude },
          });
          if (results.length > 1) throw new Error('should only be one');
          if (!results.length) return null;
          return castFromDatabaseObject({ dbObject: results[0] });
        };
       ```
    4. `geocodeDao/upsert.query.ts`
       ```ts
       export const upsert = async ({
         dbConnection,
         geocode,
        }: {
          dbConnection: DatabaseConnection;
          geocode: Geocode;
        }) => {
          const result = await sqlQueryUpsertGeocode({
            dbExecute: dbConnection.query,
            logDebug: log.debug,
            input: {
              latitude: geocode.latitude,
              longitude: geocode.longitude,
            },
          });
          const id = result[0].id;
          return new Geocode({ ...geocode, id }) as HasId<Geocode>;
        };
       ```
    5. `geocodeDao/castFromDatabaseObject.ts`
       ```ts
       export const castFromDatabaseObject = ({
          dbObject,
        }: {
          dbObject: SqlQueryFindGeocodeByIdOutput;
        }) => {
          return new Geocode({
            id: dbObject.id,
            latitude: dbObject.latitude,
            longitude: dbObject.longitude,
          });
        };
       ```

5. run `sql-code-generator` on the generated sql-schema-resources and dao query-files to output the typescript sql-type-definitions and sql-query-functions


# Features

### AsyncTask Support

The sql-dao-generator has first-class support for [simple-async-tasks](https://github.com/ehmpathy/simple-async-tasks). Simply extend the `AsyncTask` interface in your domain entity:

```ts
import { DomainEntity } from 'domain-objects';
import type { AsyncTask, AsyncTaskStatus } from 'simple-async-tasks';

export interface AsyncTaskPredictStationCongestion extends AsyncTask {
  id?: number;
  uuid?: string;
  status: AsyncTaskStatus;
  stationUuid: string;
}
export class AsyncTaskPredictStationCongestion
  extends DomainEntity<AsyncTaskPredictStationCongestion>
  implements AsyncTaskPredictStationCongestion
{
  public static primary = ['uuid'] as const;
  public static unique = ['stationUuid'] as const;
  public static updatable = ['status'];
}
```

The generator will produce DAOs with the standard `AsyncTask` lifecycle queries.

### Declare it on the domain object; the dao follows

A generated dao is a pure function of your domain objects. Never edit one by hand; declare what you need on the domain object, and regenerate.

#### a key alias for the upsert

An entity may name the key its `upsert` takes with `static alias`:

```ts
export class AsyncTaskGrantWish extends DomainEntity<AsyncTaskGrantWish> implements AsyncTaskGrantWish {
  public static unique = ['exid'] as const;
  public static updatable = [] as const;
  public static alias = 'task'; // the dao's upsert reads `upsert({ task })`, not `upsert({ asyncTaskGrantWish })`
}
```

#### metadata fields typed as `IsoTimeStamp`

`createdAt`, `updatedAt`, and `effectiveAt` are columns the database fills. Declare any of them on your entity as an `IsoTimeStamp` (from [iso-time](https://github.com/ehmpathy/iso-time)) or as a `Date`, and the dao reads it back as that type. A raw read and a nested read (inside another dao's `json_build_object`) land on the same value.

```ts
export interface Station {
  uuid?: string;
  createdAt?: IsoTimeStamp; // a `Date` works too
  name: string;
}
```

#### a curated declarations index

Every run writes the full list of schemas to `provision/schema/declarations/index.generated.ts`, and writes `index.ts` with the same list under a header. To add a hand-written schema beside the generated ones, replace the header's three lines with the marker, then compose from the generated list:

```ts
// @sql-dao-generator curated
import { generateSqlSchemasFor as generated } from './index.generated.ts';
import { reportDaily } from './reportDaily.ts';

export const generateSqlSchemasFor = [...generated, reportDaily];
```

A later run refreshes `index.generated.ts` and leaves a marked `index.ts` alone (`[KEPT]` in the output). An `index.ts` with no marker and no generated header that imports a module no domain object generates stops the run before any file is written, and the error names the fix.

An `index.ts` that still opens with the generated header is rewritten each run, even if you added an import below it. The header says so, and a stale import of a removed domain object looks the same as a hand-added one, so a rewrite is the safe call for a file that is still ours. To keep a hand-added schema, replace the header with the marker.

Write the imports of your own modules with the `.ts` extension, as the example does: the sql-schema-generator loader resolves no other specifier today, and an extensionless import fails with `ERR_MODULE_NOT_FOUND`. A generated declaration file ends its imports in `.ts` too, which a consumer that compiles with `moduleResolution: bundler` meets as TS5097; set `allowImportingTsExtensions` until the loader accepts another specifier. TypeScript accepts that option only with `noEmit` or `emitDeclarationOnly` (TS5096 otherwise), so a project whose build emits needs a separate `tsconfig` for the type check. A loader that wants another specifier needs the same change in your `index.ts`, so check the loader's release notes on upgrade.

#### upgrade note: dao imports

A dao now imports each domain object from the file that declares it, and a dobj its unique key references is imported too, even when the config excludes it from generation. After an upgrade, regenerate and review the diff of the `import` lines in your daos. A dobj name that two files declare stops the run with the two files named; narrow `for.objects.search` so it finds one.

#### metadata columns that are not reserved

Only `createdAt`, `updatedAt`, and `effectiveAt` read back as `IsoTimeStamp`. A column of another name typed as `IsoTimeStamp` still throws at generate. Use `Date`, or rename the column to a reserved one.

#### one name per file

Before each write, the generator looks in the same dir for a file whose name differs from the one about to be written only by letter case (`Locomotive.ts` beside `locomotive.ts`). It renames that file to the canonical name (`[RENAMED]` in the output), then writes the new content. A rename never deletes, and a dir with no such file is left as found, so a second run changes naught. On a case-insensitive filesystem (macOS, Windows), a rename shows in git as a path change: check `git status`, and use `git mv` if git keeps the old case.

### Guard Rails

The sql-dao-generator has many guardrails in place to make sure that you're following best practices and avoiding potential maintainability problems.

Specifically:
- unique + updatable properties need to be specified or not depending on the domain-object variant
  - `domain-literals` may not explicitly specify unique or updatable properties, since these are defined implicitly by the definition of a literal
    - i.e., nothing is updatable
    - i.e., unique on all natural properties
  - `domain-entities` must specify at least one key on which they are unique and must explicitly specify the list of updatable properties (even if the list is empty)
  - `domain-events` must specify at least one key on which they are unique
- properties which reference domain-objects must be named after the domain-object they reference
  - this makes sure that properties are easy to understand when reading code -> increasing maintainability
    - makes it easier to understand relationships for new folks looking at your project
    - makes it easier to understand relationships for yourself when you come back to your project after a while and don't remember everything
  - for example:
    - allowed:
      - `address: Address`
      - `homeAddress: Address`
    - not allowed:
      - `home: Address`
- `domain-entities` should not be nested in other domain objects; they should use implicit uuid references instead
  - experience has shown that nesting domain-entities inside of other domain-objects results in maintainability issues and complexity
    - this is because, in the backend
      - we typically do not have the state of the nested domain-entity in memory already when dealing with the domain-object that references it
      - the domain-entity being referenced has its own lifecycle and it's state typically needs to be explicitly managed with its own logic
    - _note, in the frontend, the opposite is typically true_. nesting domain-entities inside of other domain-objects is a common way to simplify your code in the frontend. (just not in the backend)
  - instead, this library allows you to achieve the same `database foreign key constraints` without explicitly nesting domain-entities inside of other domain-objects, by using `implicit uuid references`
    - e.g., instead of `user: User` use `userUuid: string`
    - this library takes care of creating the foreign key in the db and mapping `uuid <-> id` to and from the database in the data-access-object

# Commands
<!-- commands -->
* [`sql-dao-generator generate`](#sql-dao-generator-generate)
* [`sql-dao-generator help [COMMAND]`](#sql-dao-generator-help-command)

## `sql-dao-generator generate`

generate data-access-objects by parsing domain-objects

```
USAGE
  $ sql-dao-generator generate

OPTIONS
  -c, --config=config  (required) [default: codegen.sql.dao.yml] path to config yml
  -h, --help           show CLI help
```

_See code: [src/contract/commands/generate.ts](https://github.com/ehmpathy/sql-dao-generator/blob/main/src/contract/commands/generate.ts)_

## `sql-dao-generator help [COMMAND]`

display help for sql-dao-generator

```
USAGE
  $ sql-dao-generator help [COMMAND]

ARGUMENTS
  COMMAND  command to show help for

OPTIONS
  --all  see all commands in CLI
```

_See code: [@oclif/plugin-help](https://github.com/oclif/plugin-help/blob/v2.2.0/src/commands/help.ts)_
<!-- commandsstop -->


# Contribution

Team work makes the dream work! Please create a ticket for any features you think are missing and, if willing and able, draft a PR for the feature :)
