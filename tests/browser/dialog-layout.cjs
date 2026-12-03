const {chromium,expect}=require('@playwright/test')
async function measure(dialog){
  return dialog.evaluate(d=>{
    const body=d.querySelector('.dialog-body'),footer=d.querySelector('footer'),header=d.querySelector('header')
    const top=header.getBoundingClientRect().top,bottom=footer.getBoundingClientRect().bottom
    body.scrollTop=body.scrollHeight
    if(body.scrollTop===0||header.getBoundingClientRect().top!==top||footer.getBoundingClientRect().bottom!==bottom||top<0||bottom>innerHeight||d.scrollWidth>d.clientWidth+1||body.scrollWidth>body.clientWidth+1)throw Error('Dialog layout regression')
    return [d.offsetWidth,d.offsetHeight]
  })
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{for(const [width,height,lang] of [[1440,900,'en'],[390,844,'ar'],[844,390,'en']]){
    const p=await browser.newPage({viewport:{width,height},colorScheme:lang==='ar'?'dark':'light'})
    await p.addInitScript(l=>localStorage.setItem('khutwa.language',l),lang)
    await p.goto(process.argv[2]??'http://localhost:4173/KhutwaBoard/')
    await p.locator('.hero button').click()
    const d=p.locator('dialog[open]'),field=d.locator('[name=title]')
    await expect(field).toBeFocused()
    const title=(lang==='ar'?'مراجعة عنوان المهمة الطويل ':'Review the full task title ').repeat(6).trim()
    await field.fill(title)
    console.log(width,height,lang,'new task',await measure(d))
    await d.locator('footer .primary').click()
    await p.locator('.task').filter({hasText:title}).click()
    await expect(field).toHaveValue(title)
    await expect(d.locator('.ticket-comments')).toHaveCount(1)
    console.log('edit task',await measure(d))
    await p.keyboard.press('Escape')
    await p.locator('.sprintbar button').first().click()
    await expect(d).toHaveClass(/roomy-dialog/)
    await expect(d.locator('footer button.primary')).toBeInViewport()
    await p.keyboard.press('Escape')
    await p.locator('.shortcut-trigger').click()
    await expect(d).not.toHaveClass(/roomy-dialog/)
    console.log('shortcuts',await d.boundingBox())
    await p.keyboard.press('Escape');await p.close()
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
