import * as SQLite from 'expo-sqlite';

export type Contact = {
  id: number;
  name: string;
  phone: string;
  email: string | null;
};

export type ContactInput = {
  name: string;
  phone: string;
  email?: string;
};

// Une seule connexion partagée par toute l'application
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDBConnection(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('contacts.db');
  }
  return dbPromise;
}

// Exécute une opération avec journalisation de l'erreur, puis la propage à l'UI
async function withDb<T>(
  label: string,
  action: (db: SQLite.SQLiteDatabase) => Promise<T>
): Promise<T> {
  try {
    const db = await getDBConnection();
    return await action(db);
  } catch (error) {
    console.error(`Erreur (${label}) :`, error);
    throw error;
  }
}

function assertValid(c: ContactInput) {
  if (!c.name || !c.name.trim() || !c.phone || !c.phone.trim()) {
    throw new Error('Le nom et le téléphone sont obligatoires.');
  }
}

// --- Schéma ---------------------------------------------------------------

export function createTables(): Promise<void> {
  return withDb('createTables', async (db) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT
      );`);
  });
}

export function createIndexes(): Promise<void> {
  return withDb('createIndexes', async (db) => {
    await db.execAsync('CREATE INDEX IF NOT EXISTS idx_name ON contacts(name);');
  });
}

// --- CREATE ---------------------------------------------------------------

export function insertContact(name: string, phone: string, email?: string): Promise<void> {
  return withDb('insertContact', async (db) => {
    assertValid({ name, phone });
    await db.runAsync(
      'INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?);',
      [name.trim(), phone.trim(), email?.trim() ? email.trim() : null]
    );
  });
}

// Insertion de plusieurs contacts dans une transaction :
// si un seul échoue, TOUT est annulé (rollback automatique).
export function insertMultipleContacts(contacts: ContactInput[]): Promise<void> {
  return withDb('insertMultipleContacts', async (db) => {
    await db.withTransactionAsync(async () => {
      for (const c of contacts) {
        assertValid(c);
        await db.runAsync(
          'INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?);',
          [c.name.trim(), c.phone.trim(), c.email?.trim() ? c.email.trim() : null]
        );
      }
    });
  });
}

// --- READ -----------------------------------------------------------------

export function getAllContacts(): Promise<Contact[]> {
  return withDb('getAllContacts', (db) =>
    db.getAllAsync<Contact>('SELECT * FROM contacts ORDER BY name ASC LIMIT 100;')
  );
}

export function getContactById(id: number): Promise<Contact | null> {
  return withDb('getContactById', (db) =>
    db.getFirstAsync<Contact>('SELECT * FROM contacts WHERE id = ?;', [id])
  );
}

// --- UPDATE ---------------------------------------------------------------

export function updateContact(
  id: number,
  name: string,
  phone: string,
  email?: string
): Promise<void> {
  return withDb('updateContact', async (db) => {
    assertValid({ name, phone });
    await db.runAsync(
      'UPDATE contacts SET name = ?, phone = ?, email = ? WHERE id = ?;',
      [name.trim(), phone.trim(), email?.trim() ? email.trim() : null, id]
    );
  });
}

// --- DELETE ---------------------------------------------------------------

export function deleteContact(id: number): Promise<void> {
  return withDb('deleteContact', async (db) => {
    await db.runAsync('DELETE FROM contacts WHERE id = ?;', [id]);
  });
}