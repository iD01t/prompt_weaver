package main

import (
	"encoding/json"
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"
)

// --- Domain ---

type FileNode struct {
	Path      string `json:"path"`
	Name      string `json:"name"`
	IsDir     bool   `json:"is_dir"`
	Size      int64  `json:"size"`
	Tokens    int    `json:"tokens"` // Estimated
	Extension string `json:"extension"`
}

type SearchQuery struct {
	Query string `json:"query"`
	TopK  int    `json:"top_k"`
}

type SearchResult struct {
	FilePath   string  `json:"file_path"`
	Snippet    string  `json:"snippet"`
	Similarity float64 `json:"similarity"` // 0.0 to 1.0
}

// --- Logic ---

func estimateTokens(content string) int {
	// Crude approximation: 1 token ~= 4 chars
	return len(content) / 4
}

// walkDir is a helper to crawl and ignore things
func crawlFiles(root string) ([]FileNode, error) {
	var nodes []FileNode
	
	err := filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		
		// Ignore common junk
		if d.IsDir() {
			if strings.HasPrefix(d.Name(), ".") || d.Name() == "node_modules" || d.Name() == "vendor" {
				return filepath.SkipDir
			}
			return nil
		}

		if strings.HasPrefix(d.Name(), ".") {
			return nil
		}

		// Simple file processing
		info, _ := d.Info()
		
		// In a real app we'd read the file for tokens, here we use size for speed in this demo
		// b, _ := os.ReadFile(path)
		
		nodes = append(nodes, FileNode{
			Path:      path,
			Name:      d.Name(),
			IsDir:     false,
			Size:      info.Size(),
			Tokens:    int(info.Size() / 4),
			Extension: filepath.Ext(path),
		})
		
		return nil
	})
	
	return nodes, err
}

// --- Vector DB Mock ---

type MockVectorDB struct {
	// In-memory embedding storage simulation
}

func (db *MockVectorDB) Search(query string) []SearchResult {
	// Simulate "Semantic Search" by just returning hardcoded cool-sounding results 
	// or random text from the codebase.
	
	results := []SearchResult{
		{FilePath: "auth/jwt_provider.go", Snippet: "func ValidateToken(t string) (Claims, error) { ... }", Similarity: 0.92},
		{FilePath: "middleware/logger.go", Snippet: "func RequestLogger(next http.Handler) http.Handler { ... }", Similarity: 0.85},
		{FilePath: "database/postgres.go", Snippet: "const MaxConn = 100\nvar db *sql.DB", Similarity: 0.78},
	}
	
	// Sort by similarity
	sort.Slice(results, func(i, j int) bool {
		return results[i].Similarity > results[j].Similarity
	})
	
	return results
}

// --- Handlers ---

func handleFiles(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	// For demo purpose, scan current dir
	wd, _ := os.Getwd()
	files, _ := crawlFiles(wd)
	json.NewEncoder(w).Encode(files)
}

func handleSemanticSearch(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	var q SearchQuery
	if err := json.NewDecoder(r.Body).Decode(&q); err != nil {
		http.Error(w, err.Error(), 400)
		return
	}

	time.Sleep(300 * time.Millisecond) // Simulate inference latency
	db := MockVectorDB{}
	results := db.Search(q.Query)
	json.NewEncoder(w).Encode(results)
}

func enableCors(w *http.ResponseWriter) {
	(*w).Header().Set("Access-Control-Allow-Origin", "*")
	(*w).Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
	(*w).Header().Set("Access-Control-Allow-Headers", "Content-Type")
}

func main() {
	fmt.Println("Prompt Weaver AI Service running on :9091")
	
	http.HandleFunc("/api/files", handleFiles)
	http.HandleFunc("/api/search", handleSemanticSearch)
	
	log.Fatal(http.ListenAndServe(":9091", nil))
}
