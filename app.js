const input = document.getElementById("input");
const button = document.getElementById("generateBtn");

let files = [];

input.addEventListener("change", (e) => {
    const all = Array.from(e.target.files || []);

    console.log("RAW FILES:", all.length);

    for (const f of all) {
        console.log(f.name, f.type);
    }

    files = all.filter(f =>
        /\.(png|jpg|jpeg|webp)$/i.test(f.name)
    );

    console.log("FILTERED IMAGES:", files.length);
});

button.addEventListener("click", generatePDF);

async function generatePDF() {
    if (!files.length) {
        alert("Aucune image détectée dans le dossier.");
        return;
    }

    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();

    for (const file of files) {
        const bytes = await file.arrayBuffer();
        const name = file.name.toLowerCase();

        let image;

        try {
            if (name.endsWith(".png")) {
                image = await pdfDoc.embedPng(bytes);
            } else {
                image = await pdfDoc.embedJpg(bytes);
            }

            const page = pdfDoc.addPage([image.width, image.height]);

            page.drawImage(image, {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height
            });

        } catch (err) {
            console.warn("Image ignorée (format invalide) :", file.name);
        }
    }

    const pdfBytes = await pdfDoc.save();
    download(pdfBytes, "forem_photos.pdf");
}

function download(data, filename) {
    const blob = new Blob([data], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
}