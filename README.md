# base64-pdf-inspect

Zero-dependency MIT-licensed Node.js CLI to validate and decode Base64, Base64url, and `data:application/pdf;base64,...` strings offline without pasting sensitive API or EDI payloads into cloud websites. Verifies `%PDF-` header version, `%%EOF` trailer integrity, encryption flags, estimated page count, and SHA-256 checksum.

Need a browser-local visual Base64 to PDF decoder, previewer, and downloader with zero server uploads? Open [PDFFields Base64 to PDF](https://www.pdffields.com/base64-to-pdf).

## Usage

```bash
node cli.mjs api-response.b64.txt
node cli.mjs api-response.b64.txt --json
```

## Run Tests

```bash
node --test test.mjs
```

## License

MIT License. Built by [PDFFields](https://www.pdffields.com/).
