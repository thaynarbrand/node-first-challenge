import { createVerify } from "node:crypto";
import { Database } from "./database.js";
import { buildRoutePath } from "./utils/build-route-path.js";

const db = new Database()
export const routes = [
    {
        method: 'GET',
        path: buildRoutePath('/tasks'),
        handler: (req, res) => {
            const { title, description } = req.query
            const tasks = db.select('tasks');
            const filteredTasks = tasks.filter(task => {
                const titleLower = task.title.toLowerCase();
                const descriptionLower = task.description.toLowerCase();
                if (title && description) {
                    return titleLower.includes(title.toLowerCase()) && descriptionLower.includes(description.toLowerCase());
                } else if (title) {
                    return titleLower.includes(title.toLowerCase());
                } else {
                    return true;
                }
            });
            res.end(JSON.stringify(filteredTasks));
        }
    },
    {
        method: 'POST',
        path: buildRoutePath('/tasks'),
        handler: (req, res) => {
            const { title, description } = req.body;
            db.insert('tasks', { title, description, id: crypto.randomUUID(), completed_at: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
            res.writeHead(201).end();
        }
    },
    {
        method: 'PUT',
        path: buildRoutePath('/tasks/:id'),
        handler: (req, res) => {
            const { id } = req.params
            const { title, description } = req.body;
            const updatedTask = db.update('tasks', id, { title, description, updated_at: new Date().toISOString() });
            if (updatedTask) {
                res.end(JSON.stringify(updatedTask));
            } else {
                res.writeHead(404).end();
            }
        }
    },
    {
        method: 'DELETE',
        path: buildRoutePath('/tasks/:id'),
        handler: (req, res) => {
            const { id } = req.params
            const removedTask = db.delete('tasks', id);
            if (removedTask) {
                res.end(JSON.stringify(removedTask));
            } else {
                res.writeHead(404).end();
            }
        }
    },
    {
        method: 'PATCH',
        path: buildRoutePath('/tasks/:id/complete'),
        handler: (req, res) => {
            const { id } = req.params
            const taskSelecionada = db.select('tasks').find(task => task.id === id);
            if (!taskSelecionada) {
                return res.writeHead(404).end();
            }
            const task = db.update('tasks', id, { completed_at: taskSelecionada.completed_at ? null : new Date().toISOString(), updated_at: new Date().toISOString() });
            res.end(JSON.stringify(task));

        }
    }
]