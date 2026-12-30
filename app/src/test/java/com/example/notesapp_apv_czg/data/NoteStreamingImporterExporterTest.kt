package com.example.notesapp_apv_czg.data

import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream

private class InMemoryNoteDao : NoteDao {
    val inserted = mutableListOf<Note>()

    override fun getAllNotes() = kotlinx.coroutines.flow.MutableStateFlow<List<Note>>(inserted).asStateFlow()

    override suspend fun getNotesBatch(limit: Int, offset: Int): List<Note> {
        return inserted.sortedByDescending { it.createdAtMillis }
            .drop(offset)
            .take(limit)
    }
    override fun getAllTasks() = getAllNotes()
    override suspend fun getPendingTasksForReminders(): List<Note> =
        inserted.filter { it.isTask && !it.isCompleted && it.dueDateMillis != null }
    override fun getFavorites() = getAllNotes()
    override fun search(q: String) = getAllNotes()
    override suspend fun getById(id: Long): Note? = inserted.find { it.id == id }

    override suspend fun insert(note: Note): Long {
        val nextId = (inserted.size + 1).toLong()
        val persisted = note.copy(id = nextId)
        inserted.add(persisted)
        return nextId
    }

    override suspend fun insertBackup(notes: List<Note>) { notes.forEach { insert(it) } }

    override suspend fun update(note: Note) {
        val index = inserted.indexOfFirst { it.id == note.id }
        if (index >= 0) {
            inserted[index] = note
        }
    }

    override suspend fun delete(note: Note) {
        inserted.removeIf { it.id == note.id }
    }
}

private class NoopLogger : StructuredLogger {
    override fun info(event: String, data: Map<String, String>) {}
    override fun error(event: String, throwable: Throwable?, data: Map<String, String>) {}
}

class NoteStreamingImporterExporterTest {
    @Test
    fun `export and import notes using streaming`() = runBlocking {
        val noteDao = InMemoryNoteDao()
        val importerExporter = NoteStreamingImporterExporter(
            noteDao = noteDao,
            logger = NoopLogger()
        )

        noteDao.insert(
            Note(
                title = "First",
                description = "One"
            )
        )
        noteDao.insert(
            Note(
                title = "Second",
                description = "Two"
            )
        )

        val output = ByteArrayOutputStream()
        val exportedCount = importerExporter.exportNotes(output)
        assertEquals(2, exportedCount)

        val data = output.toByteArray()
        val input = ByteArrayInputStream(data)
        val importedCount = importerExporter.importNotes(input)
        assertEquals(2, importedCount)
    }

    @Test
    fun `an invalid backup leaves existing notes available for recovery`() = runBlocking {
        val dao = InMemoryNoteDao()
        dao.insert(Note(title = "Existing", description = "Keep this"))
        val backup = NoteStreamingImporterExporter(dao, NoopLogger())

        val invalid = ("""{"title":"Partial"}""" + "\n{invalid json]").byteInputStream()
        val failure = runCatching { backup.importNotes(invalid) }
        assertTrue(failure.isFailure)
        assertEquals(listOf("Existing"), dao.inserted.map { it.title })

        val exported = ByteArrayOutputStream()
        assertEquals(1, backup.exportNotes(exported))
        val restoredDao = InMemoryNoteDao()
        val restoredBackup = NoteStreamingImporterExporter(restoredDao, NoopLogger())
        assertEquals(1, restoredBackup.importNotes(exported.toByteArray().inputStream()))
        assertEquals("Keep this", restoredDao.inserted.single().description)
    }
}
