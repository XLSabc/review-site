// 03　冒泡排序，为什么要减去 i
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
void bubble(int a[],int n){
    for(int i=0;i<n-1;++i){
        for(int j=0;j<n-1-i;++j){
            if(a[j]>a[j+1]){
                int t=a[j];
                a[j]=a[j+1];
                a[j+1]=t;
            }
        }
    }
}
int main(){
    int a[]={8,3,4,9,7};
    bubble(a,5);
    for(int x:a) cout<<x<<" ";
    return 0;
}
