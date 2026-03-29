export interface IGetUserNotificationResponse {
    list: []
}

export interface ICreateUserNotificationBody {
    employeeId: number;
    userId: number;
    title: string;
    description: string;
    type: number;
}
