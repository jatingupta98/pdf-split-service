const express = require('express');
const { PDFDocument } = require('pdf-lib');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/', (req, res) => {
    res.send('PDF Split API is running 🚀');
});

app.post('/split-pdf', async (req, res) => {
    try {
        const { file, pages } = req.body;

        if (!file || !pages || pages.length === 0) {
            return res.status(400).send('Invalid input');
        }

        const pdfBytes = Buffer.from(file, 'base64');
        const pdfDoc = await PDFDocument.load(pdfBytes);

        const newPdf = await PDFDocument.create();

        const copiedPages = await newPdf.copyPages(
            pdfDoc,
            pages.map(p => p - 1)
        );

        copiedPages.forEach(page => newPdf.addPage(page));

        const newPdfBytes = await newPdf.save();

        res.json({
            file: Buffer.from(newPdfBytes).toString('base64')
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Error splitting PDF');
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
