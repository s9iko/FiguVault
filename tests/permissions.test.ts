import { beforeAll, expect, test } from "vitest";
import { addUser, ana, as, ben, early, setUp } from "./database";

beforeAll(setUp);

test("signing up creates a profile, and each user sees only their own", async () => {
  const sql = "select username from public.profiles";
  expect(await as(ana, sql)).toEqual([{ username: "Ana_Collects" }]);
  expect(await as(ben, sql)).toEqual([{ username: "ben" }]);
  await expect(as(null, sql)).rejects.toThrow("permission denied");
});

test("users cannot write to profiles", async () => {
  await expect(as(ana, "update public.profiles set username = 'mine'")).rejects.toThrow("permission denied");
  await expect(as(ana, "delete from public.profiles")).rejects.toThrow("permission denied");
  await expect(as(ana, `insert into public.profiles (id, username) values ('${ben}', 'mine')`)).rejects.toThrow("permission denied");
});

test("usernames are unique whatever the capitals", async () => {
  expect(await as(null, "select public.username_available('ANA_collects') as free")).toEqual([{ free: false }]);
  expect(await as(null, "select public.username_available('carla') as free")).toEqual([{ free: true }]);
  await expect(addUser("cccccccc-0000-4000-8000-000000000003", { username: "BEN" })).rejects.toThrow("profiles_username_key");
});

test("malformed usernames are refused, and a missing one gets a placeholder", async () => {
  await expect(addUser("dddddddd-0000-4000-8000-000000000004", { username: "no spaces" })).rejects.toThrow("check constraint");
  const dashboardUser = "eeeeeeee-0000-4000-8000-000000000005";
  await addUser(dashboardUser, {});
  expect(await as(dashboardUser, "select username from public.profiles")).toEqual([{ username: "user_eeeeeeee0000" }]);
});

test("accounts older than the migration get a profile", async () => {
  expect(await as(early, "select username from public.profiles")).toEqual([{ username: "user_ffffffff0000" }]);
});
