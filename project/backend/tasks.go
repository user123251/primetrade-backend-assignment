package main

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// @Summary Create a new task
// @Description Create a new task for the authenticated user
// @Tags tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param input body CreateTaskInput true "Task data"
// @Success 201 {object} Task
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Router /tasks [post]
func CreateTask(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var input CreateTaskInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Sanitize and validate status/priority
	status := input.Status
	if status == "" {
		status = StatusPending
	}
	priority := input.Priority
	if priority == "" {
		priority = PriorityMedium
	}

	task := Task{
		Title:       input.Title,
		Description: input.Description,
		Status:      status,
		Priority:    priority,
		UserID:      userID.(uint),
		DueDate:     input.DueDate,
	}

	if err := db.Create(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create task"})
		return
	}

	// Load user relation
	db.Preload("User").First(&task, task.ID)

	c.JSON(http.StatusCreated, task)
}

// @Summary Get all tasks
// @Description Get all tasks for the authenticated user (admin sees all)
// @Tags tasks
// @Produce json
// @Security BearerAuth
// @Param status query string false "Filter by status"
// @Param priority query string false "Filter by priority"
// @Success 200 {array} Task
// @Failure 401 {object} map[string]string
// @Router /tasks [get]
func GetTasks(c *gin.Context) {
	userID, _ := c.Get("userID")
	role, _ := c.Get("role")

	var tasks []Task
	query := db.Preload("User")

	// Regular users only see their own tasks
	if role != RoleAdmin {
		query = query.Where("user_id = ?", userID)
	}

	// Apply filters
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}
	if priority := c.Query("priority"); priority != "" {
		query = query.Where("priority = ?", priority)
	}

	if err := query.Order("created_at DESC").Find(&tasks).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tasks"})
		return
	}

	c.JSON(http.StatusOK, tasks)
}

// @Summary Get task by ID
// @Description Get a specific task by ID
// @Tags tasks
// @Produce json
// @Security BearerAuth
// @Param id path int true "Task ID"
// @Success 200 {object} Task
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Router /tasks/{id} [get]
func GetTaskByID(c *gin.Context) {
	userID, _ := c.Get("userID")
	role, _ := c.Get("role")
	taskID := c.Param("id")

	var task Task
	if err := db.Preload("User").First(&task, taskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}

	// Check ownership (admin can access any task)
	if role != RoleAdmin && task.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, task)
}

// @Summary Update task
// @Description Update a task by ID
// @Tags tasks
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path int true "Task ID"
// @Param input body UpdateTaskInput true "Update data"
// @Success 200 {object} Task
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Router /tasks/{id} [put]
func UpdateTask(c *gin.Context) {
	userID, _ := c.Get("userID")
	role, _ := c.Get("role")
	taskID := c.Param("id")

	var task Task
	if err := db.First(&task, taskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}

	// Check ownership (admin can update any task)
	if role != RoleAdmin && task.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var input UpdateTaskInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := make(map[string]interface{})
	if input.Title != nil {
		updates["title"] = *input.Title
	}
	if input.Description != nil {
		updates["description"] = *input.Description
	}
	if input.Status != nil {
		updates["status"] = *input.Status
	}
	if input.Priority != nil {
		updates["priority"] = *input.Priority
	}
	if input.DueDate != nil {
		updates["due_date"] = *input.DueDate
	}
	updates["updated_at"] = time.Now()

	if err := db.Model(&task).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update task"})
		return
	}

	// Reload with user relation
	db.Preload("User").First(&task, task.ID)

	c.JSON(http.StatusOK, task)
}

// @Summary Delete task
// @Description Delete a task by ID (soft delete)
// @Tags tasks
// @Security BearerAuth
// @Param id path int true "Task ID"
// @Success 204
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Router /tasks/{id} [delete]
func DeleteTask(c *gin.Context) {
	userID, _ := c.Get("userID")
	role, _ := c.Get("role")
	taskID := c.Param("id")

	var task Task
	if err := db.First(&task, taskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}

	// Check ownership (admin can delete any task)
	if role != RoleAdmin && task.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	if err := db.Delete(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete task"})
		return
	}

	c.Status(http.StatusNoContent)
}
