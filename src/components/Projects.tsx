interface Project {
  id: number;
  name: string;
  description: string;
  memberIds: number[];
}

const initProjects: Project[] = [
  {
    id: 1,
    name: "E-commerce Website",
    description: "Online shopping platform",
    memberIds: [],
  },
  {
    id: 2,
    name: "Mobile App",
    description: "Cross-platform mobile application",
    memberIds: [],
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Digital marketing campaign for product launch",
    memberIds: [],
  },
];

export function ListProjects() {
  const [projects, setProjects] = useState<Project[]>(initProjects);
}
