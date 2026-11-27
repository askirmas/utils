const config = {...require(`${process.cwd()}/jest.config.json`)}

const patterns = []
, {argv} = process
for (let a = argv.length; a-->0;) {
  const pattern = argv[a]
  if (pattern.startsWith("-"))
    break
  patterns.push(`<rootDir>/**/${pattern}*`)
}

if (patterns.length)
  config.collectCoverageFrom = patterns
// coveragePathIgnorePatterns.push(`!patterns`)
module.exports = config
