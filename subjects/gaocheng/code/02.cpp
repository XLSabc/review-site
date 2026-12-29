// 02　选择排序，每轮选出最小项
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
void selectSort(int a[],int n){
    for(int i=0;i<n-1;++i){
        int k=i;
        for(int j=i+1;j<n;++j)
            if(a[j]<a[k]) k=j;
        int t=a[i];
        a[i]=a[k];
        a[k]=t;
    }
}
int main(){
    int a[]={5,1,3,3};
    selectSort(a,4);
    for(int x:a) cout<<x<<" ";
    return 0;
}
