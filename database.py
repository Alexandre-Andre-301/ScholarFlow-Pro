import sqlite3
def CriarTabela():
    conn = sqlite3.connect('notas.db')
    cursor = conn.cursor()
    """cursor.execute(
        "CREATE TABLE  IF NOT EXISTS usuarios(id INTEGER PRIMARY KEY,nome TEXT NOT NULL,email TEXT UNIQUE NOT NULL,genero TEXT NOT NULL,classe TEXT NOT NULL,senha TEXT NOT NULL,is_admin INTEGER DEFAULT 0)"
    )
    """
    """cursor.execute(
        "CREATE TABLE IF NOT EXISTS disciplinas(id INTEGER PRIMARY KEY,nome_disciplina TEXT UNIQUE  NOT NULL,id_user TEXT NOT NULL)")"""
    cursor.execute(
        "CREATE TABLE IF NOT EXISTS notas(id INTEGER PRIMARY KEY,nome_displina_nota TEXT NOT NULL,id_user INTEGER NOT NULL,nota INTEGER NOT NULL)"
    )
CriarTabela()