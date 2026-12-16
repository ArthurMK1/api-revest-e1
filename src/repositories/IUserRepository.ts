export interface CreateUserDTO {
    name: string;
    email: string;
    password: string;
}

export interface UserData{
    id: string;
    name: string;
    email: string;
    password: string;
    createAt: Date;
}

export interface IUserRepository{
    findByEmail(email: string): Promise<UserData | null>;
    create(data: CreateUserDTO): Promise<UserData>;
}