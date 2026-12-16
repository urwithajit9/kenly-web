import asyncio, json
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = Path('/tmp/browser/devproof')
OUTPUT.mkdir(parents=True, exist_ok=True)
from playwright.async_api import async_playwright

async def main():
 async with async_playwright() as p:
  browser = await p.chromium.launch(headless=True)
  context = await browser.new_context(viewport={"width":1280,"height":1800})
  page = await context.new_page()
  errors=[]
  page.on('pageerror', lambda e: errors.append(str(e)))
  # Needs the API running with seed data (devproof-platform: pnpm --filter @devproof/api dev:node)
  # and this app started with VITE_API_URL=http://localhost:8787. Admin pages run in demo mode.
  routes=['/','/docs','/directory','/directory/acme/env-mastery','/q/acme/env-mastery','/embed/acme/env-mastery','/verify/dp_aaaaaaaaaaaaaaaaaaaaaaaaaa','/badge/manage','/privacy','/privacy/confirm','/app','/app/quiz','/app/questions','/app/leads','/app/analytics','/app/settings','/app/usage']
  if os.environ.get('DEVPROOF_TEST_THEME') == 'light':
   await page.goto('http://localhost:8080',wait_until='networkidle')
   await page.get_by_role('radio',name='Light theme').click()
  violations=[]
  for path in routes:
   await page.goto('http://localhost:8080'+path,wait_until='networkidle')
   await page.add_script_tag(path=str(ROOT / 'node_modules/axe-core/axe.min.js'))
   result=await page.evaluate('async () => (await axe.run(document, {runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}})).violations.map(v=>({id:v.id, impact:v.impact, nodes:v.nodes.map(n=>n.target)}))')
   if result: violations.append({'route':path,'violations':result})
   print(path,await page.title(),await page.locator('h1').all_text_contents())
  await page.goto('http://localhost:8080/directory',wait_until='networkidle')
  await page.get_by_role('textbox',name='Search quizzes').fill('Env')
  await page.wait_for_timeout(600)
  assert await page.get_by_role('heading',name='Env Mastery').count()==1
  await page.get_by_role('link',name='View quiz').first.click()
  await page.wait_for_url('**/directory/acme/env-mastery')
  await page.goto('http://localhost:8080/app',wait_until='networkidle')
  await page.get_by_role('button',name='Continue').click()
  await page.get_by_role('button',name='Continue').click()
  await page.get_by_role('button',name='Continue').click()
  assert await page.get_by_role('button',name='Publish quiz').is_disabled()
  await page.screenshot(path='/tmp/browser/devproof/setup.png')
  await page.goto('http://localhost:8080/app/questions',wait_until='networkidle')
  before=await page.locator('main li').count()
  await page.get_by_role('button',name='Add question').click()
  await page.wait_for_timeout(300)
  assert await page.locator('main li').count()==before+1
  await page.goto('http://localhost:8080/app/leads',wait_until='networkidle')
  await page.get_by_role('textbox',name='Search leads').fill('Jamie')
  assert await page.get_by_text('jamie@example.com').count()==1
  async with page.expect_download() as d:
   await page.get_by_role('button',name='Export CSV').click()
  download=await d.value
  file=await download.path()
  data=Path(file).read_text()
  assert 'jamie@example.com' in data and 'alex@example.com' not in data
  await page.goto('http://localhost:8080/app/analytics',wait_until='networkidle')
  await page.screenshot(path='/tmp/browser/devproof/analytics.png')
  overflow=[]
  for width,height in [(390,844),(320,844)]:
   await page.set_viewport_size({'width':width,'height':height})
   for path in routes:
    await page.goto('http://localhost:8080'+path,wait_until='networkidle')
    if await page.evaluate('document.documentElement.scrollWidth > innerWidth'): overflow.append([width,path])
   await page.goto('http://localhost:8080/directory',wait_until='networkidle')
   await page.screenshot(path=f'/tmp/browser/devproof/directory-{width}.png')
  print('PAGE_ERRORS',json.dumps(errors))
  print('AXE',json.dumps(violations))
  print('OVERFLOW',json.dumps(overflow))
  assert not errors, errors
  assert not violations, violations
  assert not overflow, overflow
  await browser.close()
asyncio.run(main())
