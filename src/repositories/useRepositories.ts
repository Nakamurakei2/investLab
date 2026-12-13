import { pool } from "@/lib/db/pool";

/**
 * ユーザー情報取得処理
 */
export const getUserById = async (userId: string) => {
  try {
    console.log("userId!!!", userId);

    const query = `
    SELECT id, name, email
    FROM users
    WHERE id=$1`;

    const result = await pool.query(query, [userId]);
    console.log("result!!!", result);
    // if no record
    if (result.rowCount === 0) {
      return null;
    }

    console.log("result!", result);
    const userObject = {
      id: result.rows[0].id,
      name: result.rows[0].name,
      email: result.rows[0].email,
    };

    return userObject;
  } catch (e: unknown) {
    console.error("e!!!", e);

    return null;
  }
};
