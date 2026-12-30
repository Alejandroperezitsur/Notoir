package com.example.noto.data

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.asFlow

class NoteRepository(private val noteDao: NoteDao) {

    suspend fun insert(note: Note): Long = noteDao.insert(note)

    suspend fun update(note: Note) = noteDao.update(note)

    suspend fun delete(note: Note) = noteDao.delete(note)

    suspend fun deleteAll() = noteDao.deleteAll()

    suspend fun getAll(): List<Note> = noteDao.getAll()

    suspend fun getById(id: Int): Note? = noteDao.getById(id)

    suspend fun getPinned(): List<Note> = noteDao.getPinned()

    suspend fun getUnpinned(): List<Note> = noteDao.getUnpinned()

    suspend fun search(query: String): List<Note> = noteDao.search(query)

    fun getAllFlow(): Flow<List<Note>> = noteDao.getAll().asFlow()

    fun getPinnedFlow(): Flow<List<Note>> = noteDao.getPinned().asFlow()

    fun getUnpinnedFlow(): Flow<List<Note>> = noteDao.getUnpinned().asFlow()

    fun searchFlow(query: String): Flow<List<Note>> = noteDao.search(query).asFlow()
}
