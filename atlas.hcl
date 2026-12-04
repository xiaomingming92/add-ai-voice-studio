data "external_schema" "prisma" {
  program = [
    "pnpm",
    "exec",
    "prisma",
    "migrate",
    "diff",
    "--from-empty",
    "--to-schema",
    "prisma/schema.prisma",
    "--script",
  ]
}

env "sqlite" {
  dev = "sqlite://atlas-dev?mode=memory&_fk=1"
  url = "sqlite://data/pantone/pantone.sqlite"

  schema {
    src = data.external_schema.prisma.url
  }

  migration {
    dir = "file://prisma/atlas-migrations"
  }
}
