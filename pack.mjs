import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('WalkLog.html',read('index.html').replace(/<link.*<\/script>/,()=>'<style>'+read('dist/app.css')+'</style><script>'+read('dist/app.js').replaceAll('</script','<\\/script')+'</script>'))
