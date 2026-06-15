package main

import (
	"log"
	"os"
	"time"

	_ "github.com/example/auth-app/docs"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var db *gorm.DB

func main() {
	// Initialize database
	var err error
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "host=localhost user=postgres password=postgres dbname=authapp port=5432 sslmode=disable TimeZone=UTC"
	}

	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Auto migrate models
	err = db.AutoMigrate(&User{}, &Task{})
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	// Set Gin mode
	if os.Getenv("GIN_MODE") == "release" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Initialize router
	r := gin.Default()

	// CORS middleware
	r.Use(CORSMiddleware())

	// Swagger endpoint
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// Public routes
	public := r.Group("/api/v1")
	{
		public.POST("/auth/register", Register)
		public.POST("/auth/login", Login)
		public.GET("/health", HealthCheck)
	}

	// Protected routes
	protected := r.Group("/api/v1")
	protected.Use(AuthMiddleware())
	{
		protected.GET("/profile", GetProfile)
		protected.PUT("/profile", UpdateProfile)

		// Task routes
		protected.POST("/tasks", CreateTask)
		protected.GET("/tasks", GetTasks)
		protected.GET("/tasks/:id", GetTaskByID)
		protected.PUT("/tasks/:id", UpdateTask)
		protected.DELETE("/tasks/:id", DeleteTask)
	}

	// Admin routes
	admin := r.Group("/api/v1/admin")
	admin.Use(AuthMiddleware(), RequireRole(RoleAdmin))
	{
		admin.GET("/users", GetUsers)
		admin.GET("/users/:id", GetUserByID)
		admin.PUT("/users/:id", UpdateUser)
		admin.DELETE("/users/:id", DeleteUser)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	log.Fatal(r.Run(":" + port))
}

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

func HealthCheck(c *gin.Context) {
	c.JSON(200, gin.H{"status": "ok", "timestamp": time.Now().UTC()})
}
