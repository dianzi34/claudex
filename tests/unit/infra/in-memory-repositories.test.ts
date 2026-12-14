import { InMemoryTaskRepository } from "@/infra/fakes/in-memory-task-repository";
import { InMemoryTeamRepository } from "@/infra/fakes/in-memory-team-repository";
import { describeTaskRepositoryContract } from "../../contract/task-repository.contract";
import { describeTeamRepositoryContract } from "../../contract/team-repository.contract";

describeTaskRepositoryContract("in-memory", () => new InMemoryTaskRepository());
describeTeamRepositoryContract("in-memory", () => new InMemoryTeamRepository());
