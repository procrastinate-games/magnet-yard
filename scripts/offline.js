import fs from 'node:fs'
const html = fs
  .readFileSync('dist/index.html', 'utf8')
  .replace(
    /<script [^>]*src="\.\/(assets\/[^"]+.js)"><\/script>/,
    (_, path) =>
      '<script type="module">' +
      fs.readFileSync('dist/' + path, 'utf8').replaceAll('</script', '<\\/script') +
      '</script>',
  )
  .replace(
    /<link [^>]*href="\.\/(assets\/[^"]+.css)">/,
    (_, path) => '<style>' + fs.readFileSync('dist/' + path, 'utf8') + '</style>',
  )
fs.mkdirSync('artifacts', { recursive: true })
const notices =
  fs.readFileSync('NOTICE.txt', 'utf8') +
  '\n' +
  ['three', '@fontsource/russo-one', '@fontsource/rubik']
    .map((p) => fs.readFileSync('node_modules/' + p + '/LICENSE', 'utf8'))
    .join('\n')
fs.writeFileSync('artifacts/Magnet-Yard.html', html + '\n<!--\n' + notices + '\n-->')
fs.writeFileSync('dist/NOTICES.txt', notices)
