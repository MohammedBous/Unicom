async function run() {
  const html = await (await fetch('http://127.0.0.1:3000')).text();
  console.log('HTML length:', html.length);
  const regex = /href="([^"]+\.css[^"]*)"/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const url = match[1];
    const fullUrl = url.startsWith('http') ? url : 'http://127.0.0.1:3000' + url;
    const css = await (await fetch(fullUrl)).text();
    console.log('CSS URL:', fullUrl, 'length:', css.length);
    console.log('CSS includes brand-900:', css.includes('brand-900') || css.includes('#14532d') || css.includes('20, 83, 45'));
    console.log('CSS snippet:', css.slice(0, 500));
  }
}
run().catch(console.error);
