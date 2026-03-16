var app = angular.module("taskApp", ["ngRoute"]);

app.config(function($routeProvider) {
    $routeProvider
        .when("/login", {
            templateUrl: "views/login.html",
            controller: "AuthController"
        })
        .when("/register", {
            templateUrl: "views/register.html",
            controller: "AuthController"
        })
        .when("/dashboard", {
            templateUrl: "views/dashboard.html",
            controller: "TaskController"
        })
        .when("/add-task", {
            templateUrl: "views/add-task.html",
            controller: "TaskController"
        })
        .when("/completed", {
            templateUrl: "views/completed.html",
            controller: "TaskController"
        })
        .when("/pending", {
            templateUrl: "views/pending.html",
            controller: "TaskController"
        })
        .otherwise({
            redirectTo: "/login"
        });
});

app.run(function($rootScope, $location) {
    $rootScope.loggedInUser = JSON.parse(sessionStorage.getItem("loggedInUser")) || null;

    $rootScope.$on("$routeChangeStart", function(event, next, current) {
        if (!$rootScope.loggedInUser) {
            if (next.templateUrl !== "views/login.html" && next.templateUrl !== "views/register.html") {
                $location.path("/login");
            }
        } else {
            if (next.templateUrl === "views/login.html" || next.templateUrl === "views/register.html") {
                $location.path("/dashboard");
            }
        }
    });

    $rootScope.logout = function() {
        $rootScope.loggedInUser = null;
        sessionStorage.removeItem("loggedInUser");
        $location.path("/login");
    };
});

app.controller("AuthController", function($scope, $rootScope, $location, $timeout) {
    $scope.user = {};
    $scope.users = JSON.parse(localStorage.getItem("users")) || [];

    $scope.register = function() {
        var existingUser = $scope.users.find(u => u.username === $scope.user.username);
        if (existingUser) {
            $scope.registerError = "Username already exists.";
            $scope.registerSuccess = null;
        } else {
            $scope.users.push($scope.user);
            localStorage.setItem("users", JSON.stringify($scope.users));
            $scope.registerSuccess = "Registration successful! You can now login.";
            $scope.registerError = null;
            $scope.user = {};
            $scope.registerForm.$setPristine();
            $scope.registerForm.$setUntouched();
            $timeout(function() {
                $location.path("/login");
            }, 2000);
        }
    };

    $scope.login = function() {
        var validUser = $scope.users.find(u => u.username === $scope.user.username && u.password === $scope.user.password);
        if (validUser) {
            $rootScope.loggedInUser = validUser;
            sessionStorage.setItem("loggedInUser", JSON.stringify(validUser));
            $scope.loginError = null;
            $location.path("/dashboard");
        } else {
            $scope.loginError = "Invalid username or password.";
        }
    };
});

app.controller("TaskController", function($scope, $rootScope) {

    // Only load tasks for the logged in user
    var allTasks = JSON.parse(localStorage.getItem("tasks")) || {};
    var currentUser = $rootScope.loggedInUser ? $rootScope.loggedInUser.username : null;
    
    if (currentUser && !allTasks[currentUser]) {
        allTasks[currentUser] = [];
    }
    
    $scope.tasks = currentUser ? allTasks[currentUser] : [];

    $scope.newTask = {};

    $scope.saveToStorage = function() {
        if (currentUser) {
            allTasks[currentUser] = $scope.tasks;
            localStorage.setItem("tasks", JSON.stringify(allTasks));
        }
    };

    // CREATE
    $scope.addTask = function() {
        if ($scope.newTask.title) {
            $scope.newTask.status = "Pending";
            $scope.tasks.push($scope.newTask);
            $scope.newTask = {};
            $scope.saveToStorage();
        }
    };

    // DELETE
    $scope.deleteTask = function(index) {
        $scope.tasks.splice(index, 1);
        $scope.saveToStorage();
    };

    // UPDATE STATUS
    $scope.toggleStatus = function(task) {
        task.status = (task.status === "Pending") ? "Completed" : "Pending";
        $scope.saveToStorage();
    };
});