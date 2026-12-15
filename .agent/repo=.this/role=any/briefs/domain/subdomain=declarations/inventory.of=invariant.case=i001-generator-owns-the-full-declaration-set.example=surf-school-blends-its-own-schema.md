# i001 example — a surf school blends its own schema

## .narrative

a surf school generates declarations for `Surfer`, `Instructor` and `SurfLesson`. it also keeps a hand-written `WaveReport` schema that no domain object generates. it wants both in one plan.

the school does not edit the generated index. it names a second target dir for the generator, composes there, and leaves the generated dir to the generator.

## .timeline

- given a surf school with three domain objects
  - when the generator runs against the `declarations` target dir
    - then the dir has one declaration per domain object
    - and its index lists `Surfer`, `Instructor` and `SurfLesson`
  - when a hand-written line is added to that index, and the generator runs again
    - then the index lists exactly the three domain objects, with no hand-written line
  - when the school names a `blend` target dir, and composes the generated list with `WaveReport` there
    - then the `declarations` dir still has the full generated set
    - and the `blend` dir is the school's own
