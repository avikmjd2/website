#include <stdio.h>
#include <stdlib.h>


typedef struct Node{
    int val;
    int key;
    struct Node* next;
}Node;

typedef struct Map{
    Node** buckets;
    int cap;
    int size;
}Map;

Map* createMap(int cap){
    Map* hm= (Map*)malloc(sizeof(Map));
    if(!hm) return NULL;
    hm->cap=cap;
    hm->size=0;
    hm->buckets = (Node**)malloc(sizeof(Node*)*cap);
    return hm;
}

