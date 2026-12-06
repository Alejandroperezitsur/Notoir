package com.example.notesapp_apv_czg.ui

import android.net.Uri
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import com.example.notesapp_apv_czg.data.*
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun NoteBackupMenu() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var open by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    val transfer = remember(context) {
        NoteStreamingImporterExporter(AppDatabase.getInstance(context).noteDao(), AndroidStructuredLogger)
    }
    fun process(uri: Uri?, export: Boolean) {
        if (uri == null || busy) return
        busy = true
        scope.launch {
            val message = try {
                val count = withContext(Dispatchers.IO) {
                    if (export) {
                        requireNotNull(context.contentResolver.openOutputStream(uri, "wt")).use { transfer.exportNotes(it) }
                    } else {
                        requireNotNull(context.contentResolver.openInputStream(uri)).use { transfer.importNotes(it) }
                    }
                }
                if (export) "Notas exportadas: $count" else "Notas restauradas: $count"
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                if (export) "No se pudo guardar el respaldo." else "Respaldo inválido. Tus notas se conservaron."
            } finally { busy = false }
            Toast.makeText(context, message, Toast.LENGTH_LONG).show()
        }
    }
    val save = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/octet-stream")) { process(it, true) }
    val restore = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { process(it, false) }
    Box {
        IconButton(onClick = { open = true }, enabled = !busy) {
            Icon(Icons.Default.MoreVert, contentDescription = "Respaldos de notas")
        }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            DropdownMenuItem(text = { Text("Exportar notas sin bloqueo") }, onClick = {
                open = false
                save.launch("notas.jsonl")
            })
            DropdownMenuItem(text = { Text("Restaurar notas") }, onClick = {
                open = false
                restore.launch(arrayOf("*/*"))
            })
        }
    }
}
