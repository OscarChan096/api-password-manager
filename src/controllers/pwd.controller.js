import { pool, querys } from './../database';
import { encrypt, decrypt, toCipherNew } from '../utilities/cifrado';

/**
 * Responde con un error 500 genérico sin exponer detalles internos.
 * El mensaje real queda en los logs del servidor.
 */
const serverError = (res, error) => {
    console.error(error);
    res.status(500).json({ msg: 'Error interno del servidor.' });
};

// get
const getPwds = async (req, res) => {
    try {
        const result = await pool.query(querys.getPwds);
        res.json(result.rows);
    } catch (error) {
        serverError(res, error);
    }
}

const getPING = async (req, res) => {
    try {
        const result = await pool.query(querys.getPING);
        res.json(result.rows);
        console.log("PING result:", result.rows);
    } catch (error) {
        serverError(res, error);
    }
}


const getById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(querys.getById, [id]);
        res.json(result.rows[0]);
    } catch (error) {
        serverError(res, error);
    }
}

const getByTitle = async (req, res) => {
    try {
        const { title } = req.params;
        const result = await pool.query(querys.getByTitle, [title + "%"]);
        res.json(result.rows);
    } catch (error) {
        serverError(res, error);
    }
}

const getByUser = async (req, res) => {
    try {
        const { user } = req.params;
        const result = await pool.query(querys.getByUser, [user + "%"]);
        res.json(result.rows);
    } catch (error) {
        serverError(res, error);
    }
}

const getByNameBank = async (req, res) => {
    try {
        const { name } = req.params;
        const result = await pool.query(querys.getByNameBank, [name + "%"]);
        res.json(result.rows);
    } catch (error) {
        serverError(res, error);
    }
}

const getCards = async (req, res) => {
    try {
        const result = await pool.query(querys.getCards);
        res.json(result.rows);
    } catch (error) {
        serverError(res, error);
    }
}

const getCardsById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(querys.getCardsByIdCards, [id]);
        res.json(result.rows[0]);
    } catch (error) {
        serverError(res, error);
    }
}

const getUAPWD = async (req, res) => {
    try {
        const { userpwd } = req.params;
        const result = await pool.query(querys.getUserAppPWD, [userpwd]);
        const row = result.rows[0];
        if (!row) return res.status(404).json({ msg: 'No encontrado.' });
        // No exponer el campo passpwd
        const { passpwd: _omit, ...safeRow } = row;
        res.json(safeRow);
    } catch (error) {
        serverError(res, error);
    }
}

const getEstatusPWD = async (req, res) => {
    try {
        const result = await pool.query(querys.getEstatusPWD);
        res.json(result.rows);
    } catch (error) {
        serverError(res, error);
    }
}

/**
 * Intenta descifrar `value`. Si no está cifrado (texto plano en BD),
 * devuelve el valor sin modificar.
 */
const safePlain = (value) => {
    try {
        return decrypt(value);
    } catch {
        return value;
    }
};

const changePinUAPWD = async (req, res) => {
    try {
        const { user, currentPin, newPin } = req.body;

        if (!user || !currentPin || !newPin) {
            return res.status(400).json({ msg: 'user, currentPin y newPin son requeridos.' });
        }

        const result = await pool.query(querys.getUserAppPWD, [user.toLowerCase()]);
        const record = result.rows[0];

        if (!record) {
            return res.status(401).json({ msg: 'Credenciales incorrectas.' });
        }

        const plainPwd = safePlain(record.passpwd);

        if (currentPin !== plainPwd) {
            return res.status(401).json({ msg: 'Credenciales incorrectas.' });
        }

        const encryptedNew = encrypt(newPin);
        await pool.query(querys.updatePinByUser, [encryptedNew, user.toLowerCase()]);

        return res.status(200).json({ ok: true });
    } catch (error) {
        serverError(res, error);
    }
}

const loginUAPWD = async (req, res) => {
    try {
        const { user, pin } = req.body;

        if (!user || !pin) {
            return res.status(400).json({ msg: 'user y pin son requeridos.' });
        }

        const result = await pool.query(querys.getUserAppPWD, [user.toLowerCase()]);
        const record = result.rows[0];

        if (!record) {
            return res.status(401).json({ msg: 'Credenciales incorrectas.' });
        }

        const plainPwd = safePlain(record.passpwd);

        if (pin !== plainPwd) {
            return res.status(401).json({ msg: 'Credenciales incorrectas.' });
        }

        return res.status(200).json({ ok: true });
    } catch (error) {
        serverError(res, error);
    }
}

const cipher = (req, res) => {
    try {
        const { data, tipo } = req.query;
        if (!data || tipo === undefined) {
            return res.status(400).json({ msg: 'data y tipo son requeridos.' });
        }
        if (tipo === '0') return res.json(encrypt(data));
        if (tipo === '1') return res.json(decrypt(data));
        return res.status(400).json({ msg: 'tipo debe ser 0 (cifrar) o 1 (descifrar).' });
    } catch (error) {
        serverError(res, error);
    }
}

// post
const addPwd = async (req, res) => {
    const { title, username, userpassword, fechmodif } = req.body;

    if (title == null || userpassword == null) {
        return res.status(400).json({ msg: 'complete los campos obligatorios' });
    }

    try {
        const titleLower = title.toLowerCase();
        let result = await pool.query(querys.addPwd, [titleLower, username, userpassword, fechmodif]);
        res.json(result.rows[0]);
    } catch (error) {
        serverError(res, error);
    }
}

const addCard = async (req, res) => {
    const { account_number, date, cvv, nip, app_user_name, app_password, type, id_bank } = req.body;
    let id_bank_aux = id_bank;
    let type_aux = type;
    if (account_number == null || date == null || cvv == null || nip == null) {
        return res.status(400).json({ msg: 'Bad request.' });
    }

    if (type_aux == "" || type_aux.length == 0) type_aux = 1;

    if (id_bank_aux == "" || id_bank_aux.length == 0) id_bank_aux = 1;

    try {
        let result = await pool.query(querys.addCard, [account_number, date, cvv, nip, app_user_name, app_password, parseInt(type_aux), parseInt(id_bank_aux)]);
        res.json(result.rows[0]);
    } catch (error) {
        serverError(res, error);
    }
}

const addEstatusPWD = async (req, res) => {
    const { ID_PWD, NUEVO, ACTUALIZADO, ELIMINADO } = req.body;

    try {
        let result = await pool.query(querys.addEstatusPWD, [ID_PWD, NUEVO, ACTUALIZADO, ELIMINADO]);
        res.json(result.rows[0]);
    } catch (error) {
        serverError(res, error);
    }
}

// put
const updatePwd = async (req,res) => {
    const {id} = req.params;
    const {title, username, userpassword, fechmodif} = req.body;
    if (title == null || userpassword == null) {
        return res.status(400).json({ msg: 'Bad request.' });
    }

    try{
        let result = await pool.query(querys.updatePwd, [title, username, userpassword, fechmodif, id]);
        res.json(result.rows[0]);
    }catch (error){
        serverError(res, error);
    }
}

const updateCard = async (req,res) => {
    const {id} = req.params;
    const { account_number, date, cvv, nip, app_user_name, app_password, type, id_bank } = req.body;
    let id_bank_aux = id_bank;
    let type_aux = type;
    if (account_number == null || date == null || cvv == null || nip == null) {
        return res.status(400).json({ msg: 'Bad request.' });
    }

    if (type_aux == "" || type_aux.length == 0) type_aux = 1;

    if (id_bank_aux == "" || id_bank_aux.length == 0) id_bank_aux = 1;

    try {
        let result = await pool.query(querys.updateCard, [parseInt(id_bank_aux),account_number, date, cvv, nip, app_user_name, app_password, parseInt(type_aux), parseInt(id)]);
        res.json(result.rows[0]);
    } catch (error) {
        serverError(res, error);
    }
}

// delete
const deletePwd = async (req,res) =>{
    try{
        const { id } = req.params;
        const result = await pool.query(querys.deletePwd, [id]);
        
        if(result.rowCount === 0) return res.sendStatus(400);
        return res.sendStatus(204);
    }catch(error){
        serverError(res, error);
    }
}

const deleteCard = async (req,res) =>{
    try{
        const { id } = req.params;
        const result = await pool.query(querys.deleteCards, [id]);
        
        if(result.rowCount === 0) return res.sendStatus(400);
        return res.sendStatus(204);
    }catch(error){
        serverError(res, error);
    }
}

const deleteEstatusPWDByIdPWD = async (req,res) =>{
    try{
        const { idpwd } = req.params;
        const result = await pool.query(querys.deleteEstatusPWD, [idpwd]);
        
        if(result.rowCount === 0) return res.sendStatus(400);
        return res.sendStatus(204);
    }catch(error){
        serverError(res, error);
    }
}

/**
 * Migra todos los registros de dataPass y dataCards del cifrado antiguo
 * (sustitución de caracteres) al nuevo cifrado AES-256-GCM.
 *
 * Llamar una sola vez via: POST /api/pwd/migrate/encryption
 * Los campos que ya estén en el nuevo formato son omitidos sin tocarse.
 */
const migrateEncryption = async (req, res) => {
    const results = {
        dataPass: { migrated: 0, skipped: 0, errors: [] },
        dataCards: { migrated: 0, skipped: 0, errors: [] },
    };

    try {
        // ── dataPass ─────────────────────────────────────────────────────────
        const passwdRows = await pool.query(querys.getPwds);

        for (const row of passwdRows.rows) {
            try {
                const newUsername     = toCipherNew(row.username);
                const newUserPassword = toCipherNew(row.userpassword);

                // toCipherNew devuelve el mismo valor si ya está migrado
                if (newUsername === row.username && newUserPassword === row.userpassword) {
                    results.dataPass.skipped++;
                    continue;
                }

                await pool.query(querys.updatePwd, [
                    row.title,
                    newUsername,
                    newUserPassword,
                    row.fechmodif,
                    row.id,
                ]);
                results.dataPass.migrated++;
            } catch (err) {
                results.dataPass.errors.push({ id: row.id, error: err.message });
            }
        }

        // ── dataCards ─────────────────────────────────────────────────────────
        const cardRows = await pool.query(querys.getCards);

        for (const row of cardRows.rows) {
            try {
                const newCvv         = toCipherNew(row.cvv);
                const newNip         = toCipherNew(row.nip);
                const newAppPassword = toCipherNew(row.app_password);

                const alreadyMigrated =
                    newCvv         === row.cvv &&
                    newNip         === row.nip &&
                    newAppPassword === row.app_password;

                if (alreadyMigrated) {
                    results.dataCards.skipped++;
                    continue;
                }

                await pool.query(querys.updateCard, [
                    row.id_bank,
                    row.account_number,
                    row.date,
                    newCvv,
                    newNip,
                    row.app_user_name,
                    newAppPassword,
                    row.type,
                    row.id,
                ]);
                results.dataCards.migrated++;
            } catch (err) {
                results.dataCards.errors.push({ id: row.id, error: err.message });
            }
        }

        const hasErrors =
            results.dataPass.errors.length > 0 ||
            results.dataCards.errors.length > 0;

        return res.status(hasErrors ? 207 : 200).json({
            message: hasErrors
                ? 'Migración completada con algunos errores.'
                : 'Migración completada exitosamente.',
            results,
        });
    } catch (error) {
        serverError(res, error);
    }
};

export const methods = {
    getPwds,
    getById,
    getByTitle,
    getByUser,
    getByNameBank,
    getCards,
    getCardsById,
    getUAPWD,
    getPING,
    getEstatusPWD,
    addPwd,
    addCard,
    addEstatusPWD,
    updatePwd,
    updateCard,
    deletePwd,
    deleteCard,
    deleteEstatusPWDByIdPWD,
    cipher,
    migrateEncryption,
    loginUAPWD,
    changePinUAPWD,
}