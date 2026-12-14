import { Router } from 'express';
import { methods as pwdController } from './../controllers/pwd.controller';

const router = Router();

// ── GET ───────────────────────────────────────────────────────────────────────
router.get('/',                     pwdController.getPwds);
router.get('/get/ping',             pwdController.getPING);
router.get('/estatus/pwd',          pwdController.getEstatusPWD);
router.get('/title/:title',         pwdController.getByTitle);
router.get('/user/:user',           pwdController.getByUser);
router.get('/bank/cards',           pwdController.getCards);
// Nota: /bank/card/:name y /bank/card/:id tenían el mismo pattern; se usa un
// solo parámetro genérico y el controlador decide cómo interpretarlo.
router.get('/bank/card/:id',        pwdController.getCardsById);
router.get('/bank/card/name/:name', pwdController.getByNameBank);
router.get('/uapwd/:userpwd',       pwdController.getUAPWD);
router.get('/:id',                  pwdController.getById);

// ── AUTH ──────────────────────────────────────────────────────────────────────
router.post('/login',               pwdController.loginUAPWD);
router.put('/login/change-pin',     pwdController.changePinUAPWD);

// ── POST ──────────────────────────────────────────────────────────────────────
router.post('/',                    pwdController.addPwd);
router.post('/bank/card',           pwdController.addCard);
router.post('/estatus/pwd',         pwdController.addEstatusPWD);

// ── PUT ───────────────────────────────────────────────────────────────────────
router.put('/:id',                  pwdController.updatePwd);
router.put('/bank/card/:id',        pwdController.updateCard);

// ── DELETE ────────────────────────────────────────────────────────────────────
router.delete('/:id',               pwdController.deletePwd);
router.delete('/bank/card/:id',     pwdController.deleteCard);
router.delete('/estatus/pwd/:idpwd',pwdController.deleteEstatusPWDByIdPWD);

// ── UTILIDADES (solo en entorno de desarrollo) ────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
    // Permite cifrar/descifrar datos manualmente (solo dev/staging)
    router.get('/data/cipher',          pwdController.cipher);
    // Migración de cifrado antiguo → AES-256-GCM (ejecutar una sola vez)
    router.post('/migrate/encryption',  pwdController.migrateEncryption);
}

export default router;
