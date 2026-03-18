import fs from "node:fs/promises"



const databasePath = new URL('../db.json', import.meta.url)

export class Database {
    #database = {}

    constructor() {
        fs.readFile(databasePath, 'utf-8').then(data => {
            this.#database = JSON.parse(data)
        }).catch(() => {
            this.#persist()
        })
    }

    #persist() {
        fs.writeFile(databasePath, JSON.stringify(this.#database))
    }

    select(table) {
        const data = this.#database[table] || []
        return data
    }

    insert(table, record) {
        if (Array.isArray(this.#database[table])) {
            this.#database[table].push(record)
        } else {
            this.#database[table] = [record]
        }
        this.#persist()
    }

    update(table, id, data) {
        const rowIndex = this.#database[table].findIndex(row => row.id === id)
        if (rowIndex > -1) {
            this.#database[table][rowIndex] = { ...this.#database[table][rowIndex], ...data }
            this.#persist()
        }
        return this.#database[table][rowIndex]
    }

    delete(table, id) {
        const rowIndex = this.#database[table].findIndex(row => row.id === id)
        const deletedRecord = this.#database[table][rowIndex]
        if (rowIndex > -1) {
            this.#database[table].splice(rowIndex, 1)
            this.#persist()
        }
        return deletedRecord
    }
}