export enum DatabaseLanguage {
  MYSQL = 'mysql',
  POSTGRES = 'postgres',
}

/**
 * .what = the mechanism by which the domain objects barrel was picked
 * .why  = names the stdout tag the generate run prints, so one word serves the value and the line
 */
export enum DomainObjectsBarrelMech {
  IMPLICIT = 'IMPLICIT', // found among the candidates, since the config set no key
  EXPLICIT = 'EXPLICIT', // named by `generates.daos.using.domainObjects`
}
