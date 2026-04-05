
// Get all tasks
```graphql
{
  tasks {
    id
    title
    description
    completed
    duration
    user {
      id
      username
    }
  }
}
```

// Get task by ID
```graphql
{
  task(id: "1") {
    id
    title
    completed
    duration
    user { username }
  }
}
```

// Get all users with their tasks
```graphql
{
  users {
    id
    username
    tasks {
      id
      title
      completed
    }
  }
}
```

// Get user by ID
```graphql
{
  user(id: "1") {
    id
    username
    tasks {
      title
      duration
    }
  }
}
```

// Add a user
```graphql
mutation {
  addUser(username: "charlie") {
    id
    username
  }
}
```

// Add a task
```graphql
mutation {
  addTask(
    title: "New Task"
    description: "Some description"
    completed: false
    duration: 4
    userId: "1"
  ) {
    id
    title
    duration
    user { username }
  }
}
```

//Complete a task
```graphql
mutation {
  completeTask(id: "1") {
    id
    title
    completed
  }
}
```

//Change description 
```graphql
mutation {
  changeDescription(id: "2", description: "Updated description") {
    id
    title
    description
  }
}
```

//Delete a task 
```graphql
mutation {
  deleteTask(id: "3") {
    id
    title
  }
}
```




