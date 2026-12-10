export enum DatabaseLanguage {
  MYSQL = 'mysql',
  POSTGRES = 'postgres',
}

/**
 * .what = how the domain objects barrel was picked
 * .why  = names the stdout tag the generate run prints, so one word serves the value and the line
 */
export enum DomainObjectsBarrelVia {
  DETECTED = 'DETECTED', // found among the candidates, since the config set no key
  CONFIGURED = 'CONFIGURED', // named by `generates.daos.using.domainObjects`
}
