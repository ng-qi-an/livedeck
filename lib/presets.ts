
export const presets = {
    'static': {
        template: 'static',
        files: {
            "/Instructions": {
                code: "",
            },
            "/index.html": {
                code: 
                `<!DOCTYPE html>
<html>
  <head>
      <title>Website</title>
      <meta charset="UTF-8" />
      <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <h1>Hello world</h1>
  </body>
</html>`,
            },
            "/package.json": {
                code: `{
  "dependencies": {},
  "main": "/index.html",
  "devDependencies": {}
}
                `,
            },
            "/styles.css": ``
        }
    },
    'vanilla': {
        template: 'vanilla',
        files: {
            "/Instructions": {
                code: "",
            },
            "/index.html": {
                code: 
                `<!DOCTYPE html>
<html>
  <head>
      <title>Website</title>
      <meta charset="UTF-8" />
      <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <h1>Hello world</h1>
  </body>
</html>`,
            },
            "/styles.css": {code: ``},
            "/index.js": {  
                code: ``,
            },
            "/package.json": {
                code: `{
  "dependencies": {},
  "scripts": {
    "start": "node index.js"
  },
  "main": "index.js",
  "devDependencies": {}
}`
            }
        }
    }
}