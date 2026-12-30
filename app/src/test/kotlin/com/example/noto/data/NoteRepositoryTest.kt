package com.example.noto.data

import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.mockito.Mock
import org.mockito.junit.MockitoJUnitRunner
import org.mockito.kotlin.verify
import org.mockito.kotlin.whenever

@RunWith(MockitoJUnitRunner::class)
class NoteRepositoryTest {

    @Mock
    private lateinit var noteDao: NoteDao

    private lateinit var repository: NoteRepository

    @Before
    fun setUp() {
        repository = NoteRepository(noteDao)
    }

    @Test
    fun `insert note returns id`() {
        val note = Note(title = "Test", content = "Content")
        whenever(noteDao.insert(note)).thenReturn(1L)

        val result = repository.insert(note)

        assert(result == 1L)
        verify(noteDao).insert(note)
    }

    @Test
    fun `get all notes returns list from dao`() {
        val notes = listOf(
            Note(id = 1, title = "Note 1", content = "Content 1"),
            Note(id = 2, title = "Note 2", content = "Content 2")
        )
        whenever(noteDao.getAll()).thenReturn(notes)

        val result = repository.getAll()

        assert(result.size == 2)
        verify(noteDao).getAll()
    }

    @Test
    fun `delete note calls dao delete`() {
        val note = Note(id = 1, title = "Test", content = "Content")
        repository.delete(note)

        verify(noteDao).delete(note)
    }

    @Test
    fun `search notes calls dao search`() {
        val query = "test"
        val notes = listOf(Note(id = 1, title = "Test note", content = "Content"))
        whenever(noteDao.search(query)).thenReturn(notes)

        val result = repository.search(query)

        assert(result.size == 1)
        verify(noteDao).search(query)
    }
}
