package com.example.notesapp_apv_czg.data

import java.io.InputStream
import java.io.OutputStream
import com.google.gson.Gson
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import com.google.gson.JsonParser

class NoteStreamingImporterExporter(
    private val noteDao: NoteDao,
    private val logger: StructuredLogger
) {
    private val gson = Gson()

    suspend fun exportNotes(output: OutputStream): Int = withContext(Dispatchers.IO) {
        val writer = output.bufferedWriter()
        val batchSize = 100
        var offset = 0
        var count = 0
        try {
            while (true) {
                val batch = noteDao.getNotesBatch(limit = batchSize, offset = offset)
                if (batch.isEmpty()) {
                    break
                }
                for (note in batch.filterNot { it.isLocked }) {
                    val json = gson.toJson(note.copy(attachmentUris = emptyList(), attachmentDescriptions = emptyList()))
                    writer.write(json)
                    writer.newLine()
                    count++
                }
                offset += batch.size
                if (batch.size < batchSize) {
                    break
                }
            }
            writer.flush()
            logger.info(
                event = "notes_export_success",
                data = mapOf("count" to count.toString())
            )
            count
        } catch (e: Exception) {
            logger.error(
                event = "notes_export_failed",
                throwable = e,
                data = mapOf("count" to count.toString())
            )
            throw e
        }
    }

    suspend fun importNotes(input: InputStream): Int = withContext(Dispatchers.IO) {
        val reader = input.bufferedReader()
        var count = 0
        val notes = mutableListOf<Note>()
        try {
            while (true) {
                val line = reader.readLine() ?: break
                if (line.isBlank()) continue
                val record = JsonParser.parseString(line).asJsonObject
                val title = record.get("title")
                require(title != null && title.isJsonPrimitive && title.asJsonPrimitive.isString)
                val note = gson.fromJson(record, Note::class.java)
                require(!note.isLocked) { "Las notas bloqueadas requieren la clave del dispositivo original" }
                notes.add(note.copy(id = 0, attachmentUris = emptyList(), attachmentDescriptions = emptyList(), tags = record.getAsJsonArray("tags")?.map { it.asString } ?: emptyList()))
            }
            noteDao.insertBackup(notes)
            count = notes.size
            logger.info(
                event = "notes_import_success",
                data = mapOf("count" to count.toString())
            )
            count
        } catch (e: Exception) {
            logger.error(
                event = "notes_import_failed",
                throwable = e,
                data = mapOf("count" to count.toString())
            )
            throw e
        }
    }
}
