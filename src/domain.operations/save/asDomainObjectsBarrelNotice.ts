import chalk from 'chalk';

import type { DomainObjectsBarrelMech } from '@/src/domain.objects/constants';

/**
 * .what = the stdout line that names the domain objects barrel and how it was chosen
 * .why  = chalk is a third-party api; a named transformer lets the caller log what it yields
 *         and keeps the `✔ [TAG] <path>` shape of the neighbor lines in one place
 */
export const asDomainObjectsBarrelNotice = (input: {
  mech: DomainObjectsBarrelMech;
  path: string;
}): string =>
  `  ${chalk.green('✔')} ${chalk.green(chalk.bold(`[${input.mech}]`))} ${chalk.bold(input.path)}, the domain objects barrel`;
