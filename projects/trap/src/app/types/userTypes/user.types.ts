export interface User {
    ID: string;
    UserName: string;
    UserEmail: string;
    UserCreated: Date;
    UserSubscriptionToken: string;
    UserSubscriptionTier: number;
    UserPassword: string;
    UserReEnter: string;
}