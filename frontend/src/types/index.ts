export interface UserState {
    username: string;
    password: string;
    isLoggedIn: boolean;
  }
  
  export interface StatsCardProps {
    title: string;
    value: string | number;
    subtitle: string | React.ReactNode;
    icon: React.ReactNode;
    borderColor: string;
  }
  
  export interface AppBarComponentProps {
    onLogout: () => void;
  }