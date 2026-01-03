// export interface IUser {
//   _id: string;
//   name: string;
//   email: string;
//   phone;
//   role: {
//     _id: string;
//     name: string;
//   };
//   permissions?: {
//     _id: string;
//     name: string;
//     apiPath: string;
//     module: string;
//   }[];
// }
export interface IRole {
  _id: string;
  name: string;
}

export interface IPermission {
  _id: string;
  name: string;
  apiPath: string;
  module: string;
}

export interface IUser {
  _id: string;                     // luôn string để an toàn khi dùng trong JWT
  name: string;
  email: string;

  phone?: string | number;         // flexible: +84..., hoặc 091..., hoặc number
  avatar?: string;                 // hình từ google hoặc upload nội bộ

  provider?: 'LOCAL' | 'GOOGLE' | string;
  accountType?: 'LOCAL' | 'GOOGLE' | string;

  role?: IRole | string;           // có thể populate thành object hoặc chỉ string id
  permissions?: IPermission[];     // optional

  isActive?: boolean;

  createdAt?: Date | string;
  updatedAt?: Date | string;
}