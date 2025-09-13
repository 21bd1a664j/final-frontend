export interface User {
  userId?:string;
  UserName: string;
  Email:string;
  Password?:string;
  role:string;
  request?:boolean;
}

export interface UserDTO {
  userId?:string;
  userName: string;
  email:string;
  password?:string;
  role:string;
  adminRequest?: 'Not requested'|'Pending' | 'Promoted';
}


 