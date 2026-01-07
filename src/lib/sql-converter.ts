// A very basic, non-exhaustive list of conversions.
// This is NOT a full SQL parser and will have many limitations.

/**
 * Converts a SQL query from Oracle syntax to PostgreSQL syntax.
 * @param {string} sql The Oracle SQL query.
 * @returns {string} The converted PostgreSQL query.
 */
export function oracleToPostgres(sql: string): string {
  let convertedSql = sql;

  // Case-insensitive replacements using regex with word boundaries
  // SYSDATE -> CURRENT_TIMESTAMP
  convertedSql = convertedSql.replace(/\bSYSDATE\b/gim, 'CURRENT_DATE');
  convertedSql = convertedSql.replace(/\bSYSTIMESTAMP\b/gim, 'CURRENT_TIMESTAMP');

  // NVL(a, b) -> COALESCE(a, b)
  convertedSql = convertedSql.replace(/\bNVL\s*\(([^,]+),([^)]+)\)/gi, 'COALESCE($1, $2)');

  // Remove "FROM DUAL" for single-row selections
  convertedSql = convertedSql.replace(/\s+FROM\s+DUAL\b/gim, '');

  // Remove "clob" 
  convertedSql = convertedSql.replace(/clob|long|BFILE/gim, 'text');
  convertedSql = convertedSql.replace(/blob/gim, 'bytea');

  // Remove "number" for single-row selections
  convertedSql = convertedSql.replace(/(?:varchar2|char)?\s*\((\d+)(:?\s*byte)?\)/gim, 'varchar($1)');

  // Remove "number" for single-row selections
  convertedSql = convertedSql.replace(/number\s*\((\d+),(\d+)\)/gim, 'numeric($1, $2)');

  // Remove "using index *" for primary key constraint
  convertedSql = convertedSql.replace(/using\s+index[^\,]+/gim, '');

  // Remove remove "segment creation *" 
  convertedSql = convertedSql.replace(/segment\s+creation[^\;]+/gim, '');


  // Remove remove "ALTER TRIGGER "SHCEMA"."TALBE_NAME" ENABLE|DISABLE;" 
  convertedSql = convertedSql.replace(/alter\s+trigger\s+"?\w+"?\.\s*"?\w+"?\s+(enable|disable);/gim, '');
  
  // Remove remove "EDITIONABLE|ENABLE *" 
  convertedSql = convertedSql.replace(/EDITIONABLE|ENABLE/gim, '');
  
  
  
  // Basic handling for `rownum`. `WHERE rownum <= 10` -> `LIMIT 10`
  // This simplistic replacement assumes it's at the end of the query.
  convertedSql = convertedSql.replace(/WHERE\s+rownum\s*<=\s*(\d+)/gim, 'LIMIT $1');
  
  
  // Basic handling for `schema.package.proc_num`. 
  convertedSql = convertedSql.replace(/(\w+)\.(\w+)\.(\w+)/gim, '$1.$2$$$3');

  return convertedSql.toLowerCase().trim();
}

/**
 * Converts a SQL query from PostgreSQL syntax to Oracle syntax.
 * @param {string} sql The PostgreSQL SQL query.
 *returns {string} The converted Oracle SQL query.
 */
export function postgresToOracle(sql: string): string {
  let convertedSql = sql;

  // CURRENT_TIMESTAMP -> SYSDATE
  convertedSql = convertedSql.replace(/\bCURRENT_TIMESTAMP\b/gi, 'SYSDATE');
  
  // NOW() -> SYSDATE
  convertedSql = convertedSql.replace(/\bNOW\(\)\b/gi, 'SYSDATE');

  // COALESCE(a, b) -> NVL(a, b)
  convertedSql = convertedSql.replace(/\bCOALESCE\s*\(([^,]+),([^)]+)\)/gi, 'NVL($1, $2)');

  // Regex to find LIMIT clause at the end of the query, possibly with a semicolon.
  const limitRegex = /\bLIMIT\s+(\d+)\s*;?$/i;
  const limitMatch = convertedSql.match(limitRegex);
  
  if (limitMatch) {
    const limit = limitMatch[1];
    // Remove the LIMIT clause from the original query
    const baseQuery = convertedSql.replace(limitRegex, '').trim();
    
    // Wrap the query to use rownum correctly
    convertedSql = `SELECT * FROM (\n  ${baseQuery}\n) WHERE rownum <= ${limit}`;
  }
  
  // If a simple SELECT statement doesn't have a FROM clause, add "FROM DUAL"
  if (/^SELECT/i.test(convertedSql.trim()) && !/\bFROM\b/i.test(convertedSql)) {
      convertedSql = convertedSql.trim() + ' FROM DUAL';
  }

  return convertedSql.trim();
}
