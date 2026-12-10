// A user as the rest of the API may see it: never the password hash.
export type PublicUser = {
  id: string;
  email: string;
  name: string;
};

// What a session needs: who, and which password generation the session belongs to.
export type UserSession = {
  user: PublicUser;
  tokenVersion: number;
};

export type NewAdmin = {
  email: string;
  name: string;
  password: string;
};
