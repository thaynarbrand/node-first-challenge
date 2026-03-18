import fs from "fs";
import { parse } from "csv-parse";
import path from "path";
import { fileURLToPath } from "url";
import { Writable } from "stream";

class CsvReadStream extends fs.ReadStream {
    constructor(filePath, options = {}) {
        super(filePath, options);
        this.parser = parse({ columns: true, skip_empty_lines: true });
        this.pipe(this.parser);
    }
}

class PostRequestStream extends Writable {
    constructor(apiUrl, options = {}) {
        super({ objectMode: true, ...options });
        this.apiUrl = apiUrl;
        this.successCount = 0;
        this.errorCount = 0;
    }

    async _write(record, _, callback) {
        try {
            console.log(`Enviando: ${record.title}`);

            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(record)
            });

            if (response.ok) {
                this.successCount++;
            } else {
                this.errorCount++;
            }

            callback();
        } catch (error) {
            this.errorCount++;
            callback();
        }
    }

    _final(callback) {
        console.log(`Sucessos: ${this.successCount}`);
        console.log(`Erros: ${this.errorCount}`);
        callback();
    }
}


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pathToCsv = path.join(__dirname, "tasks.csv");

const API_URL = "http://localhost:3333/tasks";

(async () => {
    try {
        console.log("Processando CSV e fazendo requisições POST...\n");

        const csvStream = new CsvReadStream(pathToCsv);
        const postStream = new PostRequestStream(API_URL);
        csvStream.parser.pipe(postStream);

        await new Promise((resolve, reject) => {
            postStream.on('finish', resolve);
            postStream.on('error', reject);
            csvStream.on('error', reject);
        });

        console.log("\n🎉 Processamento concluído!");

    } catch (error) {
        console.error("Erro no processamento:", error);
    }
})();