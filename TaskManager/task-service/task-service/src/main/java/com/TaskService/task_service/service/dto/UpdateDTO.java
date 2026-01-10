package com.TaskService.task_service.service.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

public class UpdateDTO {
    // DTO for updating task title
    public static class TaskTitleUpdateDTO {
        @NotBlank(message = "Title cannot be blank")
        private String title;

        // Default constructor
        public TaskTitleUpdateDTO() {}

        // Getter and Setter
        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }
    }

    // DTO for updating folder name
    public static class FolderNameUpdateDTO {
        @NotBlank(message = "Name cannot be blank")
        private String name;

        // Default constructor
        public FolderNameUpdateDTO() {}

        // Getter and Setter
        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }
    }

    public static class TaskDescriptionUpdate{
        @NotBlank(message = "Description cannot be blank")
        private String description ;

        //default constructor
        public TaskDescriptionUpdate() {}

        // getter and setter
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class TaskReport{
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private long totalSeconds;

        public TaskReport(LocalDateTime startDate, LocalDateTime endDate, long totalSeconds) {
            this.startDate = startDate;
            this.endDate = endDate;
            this.totalSeconds = totalSeconds;
        }

        public LocalDateTime getStartDate() {return startDate;}
        public LocalDateTime getEndDate() {return endDate;}
        public long getTotalSeconds() {return totalSeconds;}
    }

    public static class TaskDueDateUpdateDTO {
        private String dueDate;

        public String getDueDate() {
            return dueDate;
        }

        public void setDueDate(String dueDate) {
            this.dueDate = dueDate;
        }
    }


}