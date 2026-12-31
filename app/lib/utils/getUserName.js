export function getUserName(user) {
    return [user?.first_name, user?.last_name]
        .filter((name) => typeof name === "string" && name.trim())
        .map((name) => name.trim())
        .join(" ");
}
